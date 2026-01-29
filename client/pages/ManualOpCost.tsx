import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/LoadingSpinner";

interface OpCostEntry {
  _id: string;
  month: string;
  year: number;
  autoOpCostPerKg: number;
  manualOpCostPerKg?: number;
  useManualOpCost: boolean;
  production: {
    mithaiProduction: number;
    namkeenProduction: number;
  };
}

export default function ManualOpCost() {
  const [opCosts, setOpCosts] = useState<OpCostEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [edits, setEdits] = useState<Record<string, { manual: number; useManual: boolean }>>({});

  useEffect(() => {
    fetchOpCosts();
  }, []);

  const fetchOpCosts = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/op-costs");
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      if (data.success) {
        setOpCosts(data.data || []);
        // Initialize edits with current values
        const initialEdits: Record<string, { manual: number; useManual: boolean }> = {};
        (data.data || []).forEach(item => {
          initialEdits[item._id] = {
            manual: item.manualOpCostPerKg || 0,
            useManual: item.useManualOpCost || false,
          };
        });
        setEdits(initialEdits);
      }
    } catch (error) {
      console.error("Error fetching OP costs:", error);
      toast.error("Failed to load OP costs");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (id: string) => {
    setEdits(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        useManual: !prev[id].useManual,
      }
    }));
  };

  const handleManualValueChange = (id: string, value: number) => {
    setEdits(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        manual: value,
      }
    }));
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      
      const updates = opCosts.map(cost => ({
        id: cost._id,
        manualOpCostPerKg: edits[cost._id]?.manual || 0,
        useManualOpCost: edits[cost._id]?.useManual || false,
      }));

      const response = await fetch("/api/op-costs/bulk-update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("All OP costs updated successfully!");
        fetchOpCosts();
      } else {
        toast.error(data.message || "Failed to save");
      }
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Failed to save OP costs");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="Loading OP costs..." fullScreen />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Manual OP Cost / Kg</h1>
            <p className="text-muted-foreground mt-1">
              Override the automatically calculated OP cost with manual values
            </p>
          </div>
          {opCosts.length > 0 && (
            <Button 
              onClick={handleSaveAll} 
              disabled={saving}
              size="lg"
            >
              <Save size={16} className="mr-2" />
              {saving ? "Saving..." : "Save All Changes"}
            </Button>
          )}
        </div>

        {opCosts.length === 0 ? (
          <div className="bg-card rounded-lg p-12 border text-center">
            <p className="text-muted-foreground mb-4">No OP cost entries found.</p>
            <p className="text-sm text-muted-foreground">Create an OP cost entry first to set manual values.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {opCosts.map(opCost => {
              const edit = edits[opCost._id] || { manual: 0, useManual: false };
              const totalKgs = opCost.production.mithaiProduction + opCost.production.namkeenProduction;

              return (
                <div 
                  key={opCost._id} 
                  className="bg-card rounded-lg p-6 border hover:shadow-md transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Month Info */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Period</p>
                      <p className="text-lg font-semibold">{opCost.month} {opCost.year}</p>
                      <p className="text-xs text-muted-foreground mt-2">Total Prod: {totalKgs.toFixed(2)} Kg</p>
                    </div>

                    {/* Auto OP Cost */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Auto OP Cost / Kg</p>
                      <p className="text-2xl font-bold text-blue-600">
                        ₹{opCost.autoOpCostPerKg.toFixed(2)}
                      </p>
                      <button
                        onClick={() => {
                          handleToggle(opCost._id);
                        }}
                        className={`mt-3 px-3 py-1 rounded text-xs font-medium transition ${
                          edit.useManual
                            ? "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                            : "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        }`}
                      >
                        {edit.useManual ? "Using Manual ✓" : "Using Auto ✓"}
                      </button>
                    </div>

                    {/* Manual OP Cost Input */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Manual OP Cost / Kg</p>
                      <input
                        type="number"
                        value={edit.manual || ""}
                        onChange={(e) => handleManualValueChange(opCost._id, parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        step="0.01"
                        disabled={!edit.useManual}
                        className={`w-full px-3 py-2 border rounded-md bg-input text-lg font-semibold ${
                          !edit.useManual ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        {edit.manual ? `₹${(edit.manual * totalKgs).toFixed(2)} total` : "Set a value"}
                      </p>
                    </div>

                    {/* Toggle */}
                    <div className="flex items-center justify-end">
                      <button
                        onClick={() => handleToggle(opCost._id)}
                        className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors ${
                          edit.useManual
                            ? "bg-green-500 hover:bg-green-600"
                            : "bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-700"
                        }`}
                      >
                        <span
                          className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform ${
                            edit.useManual ? "translate-x-9" : "translate-x-1"
                          }`}
                        />
                      </button>
                      <div className="ml-3 text-right">
                        <p className="text-sm font-medium">
                          {edit.useManual ? "Manual" : "Auto"}
                        </p>
                        <p className="text-xs text-muted-foreground">Mode</p>
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Mithai Prod</p>
                        <p className="font-semibold">{opCost.production.mithaiProduction.toFixed(2)} Kg</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Namkeen Prod</p>
                        <p className="font-semibold">{opCost.production.namkeenProduction.toFixed(2)} Kg</p>
                      </div>
                      <div className="bg-green-50 dark:bg-green-950 p-3 rounded">
                        <p className="text-xs text-muted-foreground">Active OP Cost / Kg</p>
                        <p className="text-lg font-bold text-green-600 dark:text-green-400">
                          ₹{(edit.useManual ? edit.manual : opCost.autoOpCostPerKg).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
