import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  AlertCircle,
  Plus,
  X,
  MoreVertical,
  Download,
  Upload,
  ChevronLeft,
  ChevronRight,
  Package,
  History,
  TrendingUp,
  Trash2,
  RefreshCw,
  Search,
  LayoutGrid,
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Category {
  _id: string;
  name: string;
}

interface SubCategory {
  _id: string;
  name: string;
  categoryId: string;
}

interface Unit {
  _id: string;
  name: string;
}

interface Vendor {
  _id: string;
  name: string;
}

interface RawMaterial {
  _id: string;
  code: string;
  name: string;
  categoryId: string;
  categoryName: string;
  subCategoryId: string;
  subCategoryName: string;
  unitId?: string;
  unitName?: string;
  hsnCode?: string;
  createdAt: string;
  lastAddedPrice?: number;
  lastVendorName?: string;
  lastPriceDate?: string;
}

interface VendorPrice {
  _id: string;
  rawMaterialId: string;
  vendorId: string;
  vendorName: string;
  quantity: number;
  unitName?: string;
  price: number;
  addedDate: string;
}

interface PriceLog {
  _id: string;
  rawMaterialId: string;
  vendorId: string;
  vendorName: string;
  oldPrice: number;
  newPrice: number;
  quantity: number;
  unitName?: string;
  changeDate: string;
  changedBy: string;
}


export default function RMManagement() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);

  // Filter state
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [filterSubCategoryId, setFilterSubCategoryId] = useState("");
  const [filterVendorId, setFilterVendorId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Form state
  const [showAddRMForm, setShowAddRMForm] = useState(false);
  const [rmFormData, setRmFormData] = useState({
    name: "",
    categoryId: "",
    subCategoryId: "",
    unitId: "",
    hsnCode: "",
  });
  const [editingRMId, setEditingRMId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success",
  );
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const priceUploadInputRef = useRef<HTMLInputElement | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Price History modal state
  const [showPriceHistoryModal, setShowPriceHistoryModal] = useState(false);
  const [selectedRMForHistory, setSelectedRMForHistory] =
    useState<RawMaterial | null>(null);
  const [rmPriceHistory, setRmPriceHistory] = useState<any[]>([]);
  const [uploadErrors, setUploadErrors] = useState<any[]>([]);
  const [showUploadErrorsModal, setShowUploadErrorsModal] = useState(false);
  const [showClearConfirmModal, setShowClearConfirmModal] = useState(false);
  const [clearPassword, setClearPassword] = useState("");

  // Fetch data on mount
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchCategories();
    fetchSubCategories();
    fetchUnits();
    fetchVendors();
    fetchRawMaterials();
  }, [navigate]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchSubCategories = async () => {
    try {
      const response = await fetch("/api/subcategories");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setSubCategories(data.data);
      }
    } catch (error) {
      console.error("Error fetching subcategories:", error);
    }
  };

  const fetchUnits = async () => {
    try {
      const response = await fetch("/api/units");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setUnits(data.data);
      }
    } catch (error) {
      console.error("Error fetching units:", error);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await fetch("/api/vendors");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setVendors(data.data);
      }
    } catch (error) {
      console.error("Error fetching vendors:", error);
    }
  };

  const fetchRawMaterials = async () => {
    try {
      const response = await fetch("/api/raw-materials");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setRawMaterials(data.data);
      }
    } catch (error) {
      console.error("Error fetching raw materials:", error);
    }
  };

  const getFilteredSubCategories = () => {
    if (!filterCategoryId) return subCategories;
    return subCategories.filter((sc) => sc.categoryId === filterCategoryId);
  };

  const getSelectedCategorySubCategories = () => {
    if (!rmFormData.categoryId) return [];
    return subCategories.filter(
      (sc) => sc.categoryId === rmFormData.categoryId,
    );
  };

  const getFilteredRawMaterials = () => {
    return rawMaterials.filter((rm) => {
      const matchesCategory =
        !filterCategoryId || rm.categoryId === filterCategoryId;
      const matchesSubCategory =
        !filterSubCategoryId || rm.subCategoryId === filterSubCategoryId;
      const matchesVendor = !filterVendorId || false;

      // Search matching - search in code, name, category, subcategory
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        rm.code.toLowerCase().includes(searchLower) ||
        rm.name.toLowerCase().includes(searchLower) ||
        rm.categoryName.toLowerCase().includes(searchLower) ||
        rm.subCategoryName.toLowerCase().includes(searchLower);

      return matchesCategory && matchesSubCategory && matchesVendor && matchesSearch;
    });
  };

  const filteredRawMaterials = getFilteredRawMaterials();
  const totalPages = Math.ceil(filteredRawMaterials.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedRawMaterials = filteredRawMaterials.slice(
    startIndex,
    endIndex,
  );

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(parseInt(value));
    setCurrentPage(1);
  };

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handleSaveRawMaterial = async () => {
    const newErrors: Record<string, string> = {};
    if (!rmFormData.name.trim()) newErrors.name = "RM name is required";
    if (!rmFormData.categoryId) newErrors.categoryId = "Category is required";
    if (!rmFormData.subCategoryId)
      newErrors.subCategoryId = "Sub-category is required";

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      const selectedCategory = categories.find(
        (c) => c._id === rmFormData.categoryId,
      );
      const selectedSubCategory = subCategories.find(
        (sc) => sc._id === rmFormData.subCategoryId,
      );
      const selectedUnit = units.find((u) => u._id === rmFormData.unitId);

      if (editingRMId) {
        const response = await fetch(`/api/raw-materials/${editingRMId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: rmFormData.name,
            categoryId: rmFormData.categoryId,
            categoryName: selectedCategory?.name,
            subCategoryId: rmFormData.subCategoryId,
            subCategoryName: selectedSubCategory?.name,
            unitId: rmFormData.unitId,
            unitName: selectedUnit?.name,
            hsnCode: rmFormData.hsnCode,
          }),
        });

        const data = await response.json();
        if (data.success) {
          setMessage("Raw material updated successfully");
          setMessageType("success");
          setShowAddRMForm(false);
          setEditingRMId(null);
          setRmFormData({
            name: "",
            categoryId: "",
            subCategoryId: "",
            unitId: "",
            hsnCode: "",
          });
          fetchRawMaterials();
        } else {
          setMessage(data.message || "Update failed");
          setMessageType("error");
        }
      } else {
        const response = await fetch("/api/raw-materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: rmFormData.name,
            categoryId: rmFormData.categoryId,
            categoryName: selectedCategory?.name,
            subCategoryId: rmFormData.subCategoryId,
            subCategoryName: selectedSubCategory?.name,
            unitId: rmFormData.unitId,
            unitName: selectedUnit?.name,
            hsnCode: rmFormData.hsnCode,
            createdBy: "admin",
          }),
        });

        const data = await response.json();
        if (data.success) {
          setMessage("Raw material created successfully");
          setMessageType("success");
          setShowAddRMForm(false);
          setRmFormData({
            name: "",
            categoryId: "",
            subCategoryId: "",
            unitId: "",
            hsnCode: "",
          });
          fetchRawMaterials();
        } else {
          setMessage(data.message || "Creation failed");
          setMessageType("error");
        }
      }
    } catch (error) {
      console.error("Error saving raw material:", error);
      setMessage("Error saving raw material");
      setMessageType("error");
    }
  };

  const handleDeleteRawMaterial = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this raw material?")) {
      return;
    }

    try {
      const response = await fetch(`/api/raw-materials/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (data.success) {
        setMessage("Raw material deleted successfully");
        setMessageType("success");
        fetchRawMaterials();
      } else {
        setMessage(data.message || "Delete failed");
        setMessageType("error");
      }
    } catch (error) {
      console.error("Error deleting raw material:", error);
      setMessage("Error deleting raw material");
      setMessageType("error");
    }
  };

  const handleEditRawMaterial = (rm: RawMaterial) => {
    navigate(`/raw-materials/${rm._id}/edit`);
  };

  // CSV upload handler with progress tracking
  const handleUploadRawMaterials = async (file: File) => {
    if (!file) return;

    setUploadLoading(true);
    setUploadProgress(0);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      // Use XMLHttpRequest to track upload progress
      const response = await new Promise<Response>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Track upload progress
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            setUploadProgress(Math.round(percentComplete));
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(
              new Response(xhr.responseText, {
                status: xhr.status,
                statusText: xhr.statusText,
              }),
            );
          } else {
            reject(new Error(`HTTP error! status: ${xhr.status}`));
          }
        });

        xhr.addEventListener("error", () => {
          reject(new Error("Upload failed"));
        });

        xhr.addEventListener("abort", () => {
          reject(new Error("Upload cancelled"));
        });

        xhr.open("POST", "/api/raw-materials/upload");
        xhr.send(formData);
      });

      const data = await response.json();

      if (data.success) {
        setUploadProgress(100);
        setMessageType("success");
        setMessage(
          `Successfully uploaded! Created: ${data.data.created}, Updated: ${data.data.updated}, Skipped: ${data.data.skipped.length}`,
        );
        setTimeout(() => {
          fetchRawMaterials();
          setMessage("");
          setUploadProgress(0);
        }, 1500);
      } else {
        setMessageType("error");
        setMessage(data.message || "Failed to upload raw materials");
        setUploadProgress(0);
      }
    } catch (error) {
      console.error("Error uploading raw materials:", error);
      setMessageType("error");
      setMessage(
        error instanceof Error ? error.message : "Error uploading raw materials",
      );
      setUploadProgress(0);
    } finally {
      setUploadLoading(false);
      if (uploadInputRef.current) {
        uploadInputRef.current.value = "";
      }
    }
  };

  // CSV upload handler for prices with progress tracking
  const handleUploadPrices = async (file: File) => {
    if (!file) return;

    setUploadLoading(true);
    setUploadProgress(0);
    setMessage("");
    setUploadErrors([]);

    try {
      const formData = new FormData();
      formData.append("file", file);

      // Use XMLHttpRequest to track upload progress
      const response = await new Promise<Response>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Track upload progress
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            setUploadProgress(Math.round(percentComplete));
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(
              new Response(xhr.responseText, {
                status: xhr.status,
                statusText: xhr.statusText,
              }),
            );
          } else {
            reject(new Error(`HTTP error! status: ${xhr.status}`));
          }
        });

        xhr.addEventListener("error", () => {
          reject(new Error("Upload failed"));
        });

        xhr.addEventListener("abort", () => {
          reject(new Error("Upload cancelled"));
        });

        xhr.open("POST", "/api/raw-materials/upload-prices");
        xhr.send(formData);
      });

      const data = await response.json();

      if (data.success) {
        setUploadProgress(100);
        setMessageType("success");
        let msg = `Successfully uploaded prices! Created: ${data.data.created}, Updated: ${data.data.updated}`;

        if (data.data.skipped.length > 0) {
          msg += `, Skipped: ${data.data.skipped.length}`;
          setUploadErrors(data.data.skipped);
          setShowUploadErrorsModal(true);
        }

        setMessage(msg);
        setTimeout(() => {
          if (data.data.skipped.length === 0) {
            fetchRawMaterials();
            setMessage("");
            setUploadProgress(0);
          }
        }, 1500);

        if (data.data.skipped.length === 0) {
          fetchRawMaterials();
        }
      } else {
        setMessageType("error");
        setMessage(data.message || "Failed to upload prices");
        setUploadProgress(0);
      }
    } catch (error) {
      console.error("Error uploading prices:", error);
      setMessageType("error");
      setMessage(
        error instanceof Error ? error.message : "Error uploading prices",
      );
      setUploadProgress(0);
    } finally {
      setUploadLoading(false);
      if (priceUploadInputRef.current) {
        priceUploadInputRef.current.value = "";
      }
    }
  };

  useEffect(() => {
    const input = uploadInputRef.current;
    if (!input) return;

    const handleChange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.files?.[0]) {
        handleUploadRawMaterials(target.files[0]);
      }
    };

    input.addEventListener("change", handleChange);
    return () => input.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const input = priceUploadInputRef.current;
    if (!input) return;

    const handleChange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.files?.[0]) {
        handleUploadPrices(target.files[0]);
      }
    };

    input.addEventListener("change", handleChange);
    return () => input.removeEventListener("change", handleChange);
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatUnit = (u?: string | null) => {
    if (!u) return null;
    const s = u.toLowerCase().trim();
    if (s.includes("kg") || s.includes("kilogram")) return "kg";
    if (s === "g" || s.includes("gram")) return "g";
    if (
      s.includes("lit") ||
      s === "l" ||
      s.includes("ltr") ||
      s.includes("litre")
    )
      return "L";
    if (s.includes("ml")) return "ml";
    if (s.includes("piece") || s.includes("pc") || s === "pcs") return "pcs";
    return u;
  };

  const handleViewRMPriceHistory = async (rm: RawMaterial) => {
    setSelectedRMForHistory(rm);
    setShowPriceHistoryModal(true);
    try {
      const response = await fetch(
        `/api/raw-materials/${rm._id}/price-history`,
      );
      const data = await response.json();
      if (data.success) setRmPriceHistory(data.data);
    } catch (error) {
      console.error("Error fetching RM price history:", error);
    }
  };

  const handleClearAllClick = () => {
    setShowClearConfirmModal(true);
    setClearPassword("");
  };

  const confirmClearAllRawMaterials = async () => {
    const CLEAR_PASSWORD = "1212";

    if (clearPassword !== CLEAR_PASSWORD) {
      setMessage("Incorrect password");
      setMessageType("error");
      return;
    }

    setShowClearConfirmModal(false);

    try {
      const response = await fetch("/api/raw-materials/clear/all", {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      if (!text) {
        throw new Error("Empty response from server");
      }

      const data = JSON.parse(text);
      if (data.success) {
        setMessageType("success");
        setMessage(data.message);
        setClearPassword("");
        setTimeout(() => {
          fetchRawMaterials();
          setMessage("");
        }, 1000);
      } else {
        setMessageType("error");
        setMessage(data.message || "Failed to clear raw materials");
      }
    } catch (error) {
      console.error("Error clearing raw materials:", error);
      setMessageType("error");
      setMessage(
        error instanceof Error ? error.message : "Error clearing raw materials",
      );
    }
  };

  const headerActions = (
    <>
      <button
        onClick={() => navigate("/raw-materials/new")}
        className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105 whitespace-nowrap text-sm"
      >
        <Plus className="w-4 h-4" />
        <span>Add Raw Material</span>
      </button>

      <button
        onClick={handleClearAllClick}
        disabled={rawMaterials.length === 0}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-4 rounded-lg transition-colors"
      >
        <Trash2 className="w-4 h-4" />
        Clear All
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            title="CSV Options"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem
            onClick={async () => {
              try {
                const res = await fetch("/api/raw-materials/export");
                if (!res.ok) throw new Error("Export failed");
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "raw-materials-export.csv";
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
              } catch (err) {
                console.error(err);
                setMessageType("error");
                setMessage("Failed to download export");
              }
            }}
            className="cursor-pointer flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => {
              const input = document.getElementById(
                "rm-upload-input",
              ) as HTMLInputElement;
              input?.click();
            }}
            className="cursor-pointer flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Upload CSV</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => {
              const input = document.getElementById(
                "rm-price-upload-input",
              ) as HTMLInputElement;
              input?.click();
            }}
            className="cursor-pointer flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Prices</span>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <a
              href="/demo-rm-create.csv"
              download
              className="cursor-pointer flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Demo CSV</span>
            </a>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <a
              href="/demo-price-upload.csv"
              download
              className="cursor-pointer flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Demo Prices</span>
            </a>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={async () => {
              try {
                setMessage("Resetting RM counter...");
                setMessageType("success");

                const res = await fetch("/api/raw-materials/reset-counter", {
                  method: "POST",
                });

                let errorMsg = "";
                if (!res.ok) {
                  errorMsg = `Server error: ${res.status} ${res.statusText}`;
                  try {
                    const errorData = await res.json();
                    errorMsg = errorData.message || errorMsg;
                  } catch {
                    // Response wasn't JSON
                  }
                  throw new Error(errorMsg);
                }

                const data = await res.json();
                if (!data.success) {
                  throw new Error(data.message || "Reset failed");
                }

                setMessage(data.message);
                setMessageType("success");
              } catch (err) {
                console.error("Reset error:", err);
                setMessageType("error");
                const errorMsg = err instanceof Error ? err.message : "Unknown error occurred";
                setMessage("Failed to reset RM counter: " + errorMsg);
              }
            }}
            className="cursor-pointer flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset Counter to RM00001</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={async () => {
              try {
                setMessage("Migrating all raw materials... This may take a moment...");
                setMessageType("success");

                const res = await fetch("/api/raw-materials/migrate/codes", {
                  method: "POST",
                });

                let errorMsg = "";
                if (!res.ok) {
                  errorMsg = `Server error: ${res.status} ${res.statusText}`;
                  try {
                    const errorData = await res.json();
                    errorMsg = errorData.message || errorMsg;
                  } catch {
                    // Response wasn't JSON
                  }
                  throw new Error(errorMsg);
                }

                const data = await res.json();
                if (!data.success) {
                  throw new Error(data.message || "Migration failed");
                }

                setMessage(data.message);
                setMessageType("success");

                // Reload raw materials
                const result = await fetch("/api/raw-materials");
                if (result.ok) {
                  const rms = await result.json();
                  setRawMaterials(rms.data || []);
                }
              } catch (err) {
                console.error("Migration error:", err);
                setMessageType("error");
                const errorMsg = err instanceof Error ? err.message : "Unknown error occurred";
                setMessage("Failed to migrate RM codes: " + errorMsg);
              }
            }}
            className="cursor-pointer flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Renumber All to RM00001 Format</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={async () => {
              if (!confirm("Are you sure you want to delete ALL prices? This cannot be undone.")) {
                return;
              }

              try {
                setMessage("Clearing all prices...");
                setMessageType("success");

                const response = await fetch("/api/raw-materials/prices/clear/all", {
                  method: "DELETE",
                });

                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();

                if (data.success) {
                  setMessageType("success");
                  setMessage(data.message);
                  setTimeout(() => {
                    fetchRawMaterials();
                    setMessage("");
                  }, 1500);
                } else {
                  setMessageType("error");
                  setMessage(data.message || "Failed to clear prices");
                }
              } catch (error) {
                console.error("Error clearing prices:", error);
                setMessageType("error");
                setMessage(
                  error instanceof Error ? error.message : "Error clearing prices",
                );
              }
            }}
            className="cursor-pointer flex items-center gap-2 text-red-600"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Prices</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={uploadInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        id="rm-upload-input"
      />
      <input
        ref={priceUploadInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        id="rm-price-upload-input"
      />
    </>
  );

  // Calculate statistics
  const totalRawMaterials = rawMaterials.length;
  const materialsWithPrices = rawMaterials.filter(rm => rm.lastAddedPrice).length;
  const materialsWithoutPrices = totalRawMaterials - materialsWithPrices;

  return (
    <Layout title="Raw Material Management">
      <>
        <PageHeader
          title="Raw Material Management"
          description="Manage all raw materials and track vendor prices"
          breadcrumbs={[{ label: "Raw Material Management" }]}
          icon={
            <Package className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          }
          actions={headerActions}
        />

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {/* Total Raw Materials Card */}
          <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 dark:from-blue-900 dark:to-blue-950 rounded-2xl p-6 shadow-lg border border-blue-400/30 dark:border-blue-800/30 text-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-blue-100 text-sm font-semibold uppercase tracking-wide">Total Materials</p>
                <h3 className="text-4xl font-bold mt-2">{totalRawMaterials}</h3>
              </div>
              <div className="bg-blue-400/30 dark:bg-blue-800/50 p-3 rounded-lg">
                <Package className="w-6 h-6 text-blue-200" />
              </div>
            </div>
            <p className="text-blue-200 text-xs font-medium">All inventory materials</p>
          </div>

          {/* With Prices Card */}
          <div className="bg-gradient-to-br from-green-500 via-green-600 to-green-700 dark:from-green-900 dark:to-green-950 rounded-2xl p-6 shadow-lg border border-green-400/30 dark:border-green-800/30 text-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-green-100 text-sm font-semibold uppercase tracking-wide">With Prices</p>
                <h3 className="text-4xl font-bold mt-2">{materialsWithPrices}</h3>
              </div>
              <div className="bg-green-400/30 dark:bg-green-800/50 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-200" />
              </div>
            </div>
            <p className="text-green-200 text-xs font-medium">{materialsWithPrices > 0 ? ((materialsWithPrices / totalRawMaterials) * 100).toFixed(1) : 0}% complete</p>
          </div>

          {/* Without Prices Card */}
          <div className="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 dark:from-orange-900 dark:to-orange-950 rounded-2xl p-6 shadow-lg border border-orange-400/30 dark:border-orange-800/30 text-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-orange-100 text-sm font-semibold uppercase tracking-wide">Pending Prices</p>
                <h3 className="text-4xl font-bold mt-2">{materialsWithoutPrices}</h3>
              </div>
              <div className="bg-orange-400/30 dark:bg-orange-800/50 p-3 rounded-lg">
                <AlertCircle className="w-6 h-6 text-orange-200" />
              </div>
            </div>
            <p className="text-orange-200 text-xs font-medium">Need vendor prices</p>
          </div>

          {/* Total Categories Card */}
          <div className="bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 dark:from-purple-900 dark:to-purple-950 rounded-2xl p-6 shadow-lg border border-purple-400/30 dark:border-purple-800/30 text-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-purple-100 text-sm font-semibold uppercase tracking-wide">Categories</p>
                <h3 className="text-4xl font-bold mt-2">{categories.length}</h3>
              </div>
              <div className="bg-purple-400/30 dark:bg-purple-800/50 p-3 rounded-lg">
                <LayoutGrid className="w-6 h-6 text-purple-200" />
              </div>
            </div>
            <p className="text-purple-200 text-xs font-medium">Organized groups</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Message Alert with Progress */}
          {message && (
            <div
              className={`p-4 rounded-lg flex items-start gap-3 border animate-in fade-in slide-in-from-top-2 duration-300 ${
                messageType === "success"
                  ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/50"
                  : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/50"
              }`}
            >
              {messageType === "success" ? (
                <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <span
                  className={
                    messageType === "success"
                      ? "text-green-800 dark:text-green-300 font-medium text-sm"
                      : "text-red-800 dark:text-red-300 font-medium text-sm"
                  }
                >
                  {message}
                </span>
                {uploadLoading && uploadProgress > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                        Upload Progress
                      </span>
                      <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
                        {uploadProgress}%
                      </span>
                    </div>
                    <div className="w-full bg-teal-200 dark:bg-teal-900/30 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-teal-500 to-cyan-500 h-2.5 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Filter Section */}
          <div className="bg-gradient-to-r from-indigo-50 via-white to-cyan-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 rounded-2xl shadow-lg p-6 mb-4 border border-indigo-100/50 dark:border-indigo-900/30">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Filter Results
            </h3>

            {/* Search Box */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-4 top-3.5 w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                <input
                  type="text"
                  placeholder="Search by code, name, category, or sub-category..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-slate-700 border-2 border-indigo-200 dark:border-indigo-900/50 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 text-indigo-700 dark:text-indigo-400">
                  Category
                </label>
                <select
                  value={filterCategoryId}
                  onChange={(e) => {
                    setFilterCategoryId(e.target.value);
                    setFilterSubCategoryId("");
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-slate-700 border-2 border-indigo-200 dark:border-indigo-900/50 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium shadow-sm hover:border-indigo-300 dark:hover:border-indigo-800/70"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 text-indigo-700 dark:text-indigo-400">
                  Sub Category
                </label>
                <select
                  value={filterSubCategoryId}
                  onChange={(e) => {
                    setFilterSubCategoryId(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-slate-700 border-2 border-indigo-200 dark:border-indigo-900/50 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium shadow-sm hover:border-indigo-300 dark:hover:border-indigo-800/70"
                >
                  <option value="">All Sub Categories</option>
                  {getFilteredSubCategories().map((subcat) => (
                    <option key={subcat._id} value={subcat._id}>
                      {subcat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 text-indigo-700 dark:text-indigo-400">
                  Vendor
                </label>
                <select
                  value={filterVendorId}
                  onChange={(e) => {
                    setFilterVendorId(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-slate-700 border-2 border-indigo-200 dark:border-indigo-900/50 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium shadow-sm hover:border-indigo-300 dark:hover:border-indigo-800/70"
                >
                  <option value="">All Vendors</option>
                  {vendors.map((vendor) => (
                    <option key={vendor._id} value={vendor._id}>
                      {vendor.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Raw Materials List Header */}
          <div className="bg-gradient-to-r from-slate-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 rounded-2xl shadow-md p-5 mb-4 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
                  <Package className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  Raw Materials List
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Showing <span className="font-bold text-slate-900 dark:text-white">{filteredRawMaterials.length}</span> material{filteredRawMaterials.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-2 px-4 py-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg border border-indigo-300 dark:border-indigo-800">
                <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">{materialsWithPrices} with prices</span>
              </div>
            </div>
          </div>

          {/* Raw Materials Table */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-indigo-600 via-indigo-600 to-purple-600 dark:from-indigo-900 dark:via-indigo-900 dark:to-purple-900 border-b-2 border-indigo-700 dark:border-indigo-800 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                      Code
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                      Sub Category
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                      Unit
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                      Last Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                      Last Purchase
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {paginatedRawMaterials.map((rm, idx) => (
                    <tr
                      key={rm._id}
                      className={`transition-all group border-l-4 border-l-transparent hover:border-l-indigo-500 h-16 ${
                        idx % 2 === 0
                          ? "hover:bg-indigo-50 dark:hover:bg-slate-700/50"
                          : "bg-slate-50 dark:bg-slate-800/50 hover:bg-indigo-50 dark:hover:bg-slate-700/50"
                      }`}
                    >
                      <td
                        className="px-3 py-3 text-xs font-bold text-white cursor-pointer transition-colors whitespace-nowrap"
                        onClick={() => navigate(`/raw-materials/${rm._id}`)}
                      >
                        <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 dark:from-indigo-700 dark:to-indigo-800 text-white text-xs font-bold group-hover:from-indigo-700 group-hover:to-indigo-800 dark:group-hover:from-indigo-800 dark:group-hover:to-indigo-900 transition-all shadow-md">
                          {rm.code}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate max-w-xs"
                        onClick={() => navigate(`/raw-materials/${rm._id}`)}
                        title={rm.name}
                      >
                        {rm.name}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        <span className="inline-block px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-bold">
                          {rm.categoryName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        <span className="inline-block px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-bold">
                          {rm.subCategoryName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {rm.unitName ? (
                          <span className="inline-block px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-full text-xs font-bold">
                            {rm.unitName}
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-500">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold whitespace-nowrap">
                        {rm.lastAddedPrice ? (
                          <span className="text-green-600 dark:text-green-400">
                            ₹{rm.lastAddedPrice.toFixed(2)}/{formatUnit(rm.unitName)}
                          </span>
                        ) : (
                          <span className="text-orange-600 dark:text-orange-400 font-bold">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {rm.lastPriceDate ? (
                          <span className="text-slate-600 dark:text-slate-400">{new Date(rm.lastPriceDate).toLocaleDateString("en-IN")}</span>
                        ) : (
                          <span className="text-orange-600 dark:text-orange-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <button
                          onClick={() => handleViewRMPriceHistory(rm)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white rounded-lg transition-all transform hover:scale-105 text-xs font-bold shadow-md hover:shadow-lg"
                          title="View price history"
                        >
                          <History size={14} />
                          <span className="hidden sm:inline">History</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="px-6 py-5 border-t-2 border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 to-indigo-50 dark:from-slate-800/50 dark:to-slate-800/30 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Items per page:
                </span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => handleItemsPerPageChange(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-white dark:bg-slate-700 border-2 border-indigo-200 dark:border-indigo-900/50 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-semibold hover:border-indigo-300"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="30">30</option>
                </select>
              </div>

              <div className="flex items-center gap-6">
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {startIndex + 1}-
                    {Math.min(endIndex, filteredRawMaterials.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900 dark:text-slate-200">
                    {filteredRawMaterials.length}
                  </span>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                    className="inline-flex items-center justify-center p-2.5 rounded-lg border-2 border-indigo-300 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 disabled:opacity-40 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400 transition-all hover:border-indigo-500 dark:hover:border-indigo-800"
                    title="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 min-w-[100px] text-center">
                    Page <span className="font-bold text-indigo-600 dark:text-indigo-400">{currentPage}</span> of <span className="font-bold text-slate-900 dark:text-slate-200">{totalPages || 1}</span>
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="inline-flex items-center justify-center p-2.5 rounded-lg border-2 border-indigo-300 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 disabled:opacity-40 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400 transition-all hover:border-indigo-500 dark:hover:border-indigo-800"
                    title="Next Page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Price History Modal */}
        {showPriceHistoryModal && selectedRMForHistory && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
              <div className="sticky top-0 bg-gradient-to-r from-teal-50 via-white to-cyan-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Price History - {selectedRMForHistory.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Code: {selectedRMForHistory.code}
                  </p>
                </div>
                <button
                  onClick={() => setShowPriceHistoryModal(false)}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 p-2 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
                {rmPriceHistory.length === 0 ? (
                  <div className="p-8 text-center text-slate-600 dark:text-slate-400">
                    No price history found for this raw material
                  </div>
                ) : (
                  <div className="p-6 space-y-4">
                    {rmPriceHistory.map((history, index) => (
                      <div
                        key={history._id || index}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          history.isPriceChange
                            ? "border-orange-300 dark:border-orange-700/50 bg-orange-50 dark:bg-orange-900/20"
                            : "border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-700/30"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {history.vendorName}
                              </span>
                              {history.isPriceChange && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-200 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200 rounded text-xs font-semibold">
                                  <TrendingUp size={14} />
                                  Price Change
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              Added on {formatDate(history.addedDate)} by{" "}
                              <span className="font-semibold">
                                {history.createdBy}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div className="bg-white/60 dark:bg-slate-800/60 p-3 rounded">
                            <p className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">
                              Price
                            </p>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">
                              ₹{history.price.toFixed(2)}
                            </p>
                          </div>
                          <div className="bg-white/60 dark:bg-slate-800/60 p-3 rounded">
                            <p className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">
                              Quantity
                            </p>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">
                              {history.quantity} {history.unitName || ""}
                            </p>
                          </div>

                          {history.isPriceChange && history.previousPrice && (
                            <>
                              <div className="bg-white/60 dark:bg-slate-800/60 p-3 rounded">
                                <p className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">
                                  Previous Price
                                </p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                  ₹{history.previousPrice.toFixed(2)}
                                </p>
                              </div>
                              <div className="bg-white/60 dark:bg-slate-800/60 p-3 rounded">
                                <p className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">
                                  Increase
                                </p>
                                <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                                  ₹
                                  {(
                                    history.price - history.previousPrice
                                  ).toFixed(2)}
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Upload Errors Modal */}
        {showUploadErrorsModal && uploadErrors.length > 0 && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
              <div className="sticky top-0 bg-gradient-to-r from-red-50 via-white to-orange-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Skipped Rows ({uploadErrors.length})
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    These rows were not imported. Please check the errors below and fix your data.
                  </p>
                </div>
                <button
                  onClick={() => setShowUploadErrorsModal(false)}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 p-2 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="p-6 space-y-3">
                  {uploadErrors.map((error, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border-2 border-red-300 dark:border-red-700/50 bg-red-50 dark:bg-red-900/20"
                    >
                      <div className="flex items-start gap-3 mb-2">
                        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-bold text-red-900 dark:text-red-200">
                            Row {error.row}
                          </p>
                          <p className="text-sm text-red-800 dark:text-red-300 mt-1">
                            {error.reason}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 p-3 bg-white/60 dark:bg-slate-900/30 rounded border border-red-200/50 dark:border-red-800/30">
                        <p className="text-xs font-mono text-slate-700 dark:text-slate-300">
                          {Object.entries(error.data)
                            .map(([key, value]) => `${key}: ${value}`)
                            .join(" | ")}
                        </p>
                      </div>
                      {error.error && (
                        <p className="text-xs text-red-700 dark:text-red-400 mt-2">
                          Error: {error.error}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clear All Confirmation Modal */}
        {showClearConfirmModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-md w-full border border-slate-200/50 dark:border-slate-700/50">
              <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-2">
                  <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Confirm Clear All
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                  This will delete ALL raw materials. This action cannot be undone.
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Enter password to confirm
                  </label>
                  <input
                    type="password"
                    value={clearPassword}
                    onChange={(e) => setClearPassword(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        confirmClearAllRawMaterials();
                      }
                    }}
                    placeholder="Enter password"
                    className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-slate-700 border-2 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
                    autoFocus
                  />
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowClearConfirmModal(false);
                      setClearPassword("");
                    }}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmClearAllRawMaterials}
                    disabled={!clearPassword}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-semibold transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    </Layout>
  );
}
