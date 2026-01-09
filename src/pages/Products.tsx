import { useState } from "react";
import {
  Plus,
  Pencil,
  Eye,
  Trash2,
  Search,
  Boxes,
  Upload,
  X,
  Download,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { RightDrawer } from "@/components/layout/RightDrawer";
import { ProductForm } from "@/components/forms/ProductForm";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/hooks/use-toast";
import { mockProducts } from "@/data/mockData";
import { Product, ProductStatus } from "@/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type DrawerMode = "create" | "edit" | "view" | null;

// Color mapping for defect types
const DEFECT_COLORS: Record<string, string> = {
  cracks:
    "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
  "color variation":
    "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700",
  "size deviation":
    "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700",
  scratches:
    "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700",
  dents:
    "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700",
  misalignment:
    "bg-pink-100 text-pink-800 border-pink-300 dark:bg-pink-900/30 dark:text-pink-300 dark:border-pink-700",
  "dimension error":
    "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
  "surface defect":
    "bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700",
  "material flaw":
    "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-700",
  "packaging damage":
    "bg-lime-100 text-lime-800 border-lime-300 dark:bg-lime-900/30 dark:text-lime-300 dark:border-lime-700",
  "label error":
    "bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-900/30 dark:text-cyan-300 dark:border-cyan-700",
  "seal issue":
    "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700",
};

// Status color mapping
const STATUS_COLORS: Record<ProductStatus, string> = {
  active:
    "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
  inactive:
    "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
  discontinued:
    "bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
};

// Status indicators
const STATUS_INDICATORS: Record<ProductStatus, string> = {
  active: "bg-green-500 dark:bg-green-400",
  inactive: "bg-red-500 dark:bg-red-400",
  discontinued: "bg-gray-500 dark:bg-gray-400",
};

export default function Products() {
  const [products, setProducts] = useLocalStorage<Product[]>(
    "qms-products",
    mockProducts
  );
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  // const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">(
    "all"
  );
  const { toast } = useToast();

  // Filter products based on search and status
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const activeProducts = products.filter((p) => p.status === "active").length;
  const inactiveProducts = products.filter(
    (p) => p.status === "inactive"
  ).length;
  const totalCost = products.reduce((sum, p) => sum + p.manufacturingCost, 0);

  const openDrawer = (mode: DrawerMode, product?: Product) => {
    setDrawerMode(mode);
    setSelectedProduct(product || null);
    if (product?.image && product.image !== "/placeholder.svg") {
      setImagePreview(product.image);
    } else {
      setImagePreview(null);
    }
  };

  const closeDrawer = () => {
    setDrawerMode(null);
    setSelectedProduct(null);
    setImagePreview(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image under 2MB",
          variant: "destructive",
        });
        return;
      }

      // Check file type
      const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please select a JPG, PNG, GIF, or WebP image",
          variant: "destructive",
        });
        return;
      }

      // In a real app, you would upload to a server
      // For demo, create a local URL
      const imageUrl = URL.createObjectURL(file);
      setImagePreview(imageUrl);
      toast({
        title: "Image Uploaded",
        description: "Image has been uploaded successfully",
      });
    }
  };

  const removeImage = () => {
    setImagePreview(null);
  };

  const handleSubmit = (data: any) => {
    const defectTypesArray = data.defectTypes
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean);

    const productImage = imagePreview || "/placeholder.svg";

    if (drawerMode === "create") {
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        ...data,
        defectTypes: defectTypesArray,
        image: productImage,
        manufacturingCost: parseFloat(data.manufacturingCost),
        status: data.status as ProductStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProducts([...products, newProduct]);
      toast({
        title: "Product Created",
        description: `${data.name} has been added successfully.`,
        className:
          "bg-green-50 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
      });
    } else if (drawerMode === "edit" && selectedProduct) {
      setProducts(
        products.map((p) =>
          p.id === selectedProduct.id
            ? {
                ...p,
                ...data,
                defectTypes: defectTypesArray,
                image: productImage,
                manufacturingCost: parseFloat(data.manufacturingCost),
                status: data.status as ProductStatus,
                updatedAt: new Date().toISOString(),
              }
            : p
        )
      );
      toast({
        title: "Product Updated",
        description: `${data.name} has been updated successfully.`,
        className:
          "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
      });
    }
    closeDrawer();
  };

  // const handleDelete = () => {
  //   if (selectedProduct) {
  //     setProducts(products.filter((p) => p.id !== selectedProduct.id));
  //     toast({
  //       title: "Product Deleted",
  //       description: `${selectedProduct.name} has been removed.`,
  //       variant: "destructive",
  //       className:
  //         "bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
  //     });
  //     setDeleteDialogOpen(false);
  //     setSelectedProduct(null);
  //   }
  // };

  const getDefectColor = (defect: string) => {
    const lowerDefect = defect.toLowerCase();
    for (const [key, color] of Object.entries(DEFECT_COLORS)) {
      if (lowerDefect.includes(key)) {
        return color;
      }
    }
    return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalog"
        description="Manage products and quality specifications"
        actions={
          <div className="flex gap-2">
            <Button
              onClick={() => openDrawer("create")}
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
        }
      />

      {/* Stats Overview - Updated for Dark Mode */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Products Card */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-100 dark:border-blue-800/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  Total Products
                </p>
                <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                  {products.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                <Boxes className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Products Card */}
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-green-100 dark:border-green-800/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                  Active Products
                </p>
                <p className="text-3xl font-bold text-green-900 dark:text-green-100">
                  {activeProducts}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center">
                <div className="w-6 h-6 bg-green-500 dark:bg-green-400 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Inventory Cost Card */}
        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-amber-100 dark:border-amber-800/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                  Total Inventory Cost
                </p>
                <p className="text-3xl font-bold text-amber-900 dark:text-amber-100">
                  ${totalCost.toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  $
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
          <Input
            placeholder="Search Products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-500"
          />
        </div>

        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as any)}
        >
          <TabsList className="bg-gray-100 dark:bg-gray-900">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 dark:text-gray-300"
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="active"
              className="data-[state=active]:bg-green-50 dark:data-[state=active]:bg-green-900/30 data-[state=active]:text-green-700 dark:data-[state=active]:text-green-300"
            >
              Active
            </TabsTrigger>
            <TabsTrigger
              value="inactive"
              className="data-[state=active]:bg-red-50 dark:data-[state=active]:bg-red-900/30 data-[state=active]:text-red-700 dark:data-[state=active]:text-red-300"
            >
              Inactive
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Grid View */}
      {filteredProducts.length === 0 ? (
        <Card className="border-dashed border-2 dark:border-gray-700">
          <CardContent className="p-12 text-center">
            <Boxes className="h-12 w-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No products found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {searchQuery
                ? "Try adjusting your search terms"
                : "Get started by adding your first product"}
            </p>
            <Button
              onClick={() => openDrawer("create")}
              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <Card
              key={product.id}
              className="hover:shadow-xl transition-all duration-300 overflow-hidden border-2 hover:border-blue-300 dark:hover:border-blue-600 relative dark:border-gray-800 dark:bg-gray-900"
            >
              {/* Status Indicator */}
              <div
                className={`absolute top-2 right-2 ${
                  STATUS_INDICATORS[product.status]
                } w-3 h-3 rounded-full`}
              />

              <div className="aspect-video bg-gradient-to-br from-blue-50 via-white to-gray-50 dark:from-blue-950/20 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center relative overflow-hidden group">
                {product.image && product.image !== "/placeholder.svg" ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Boxes className="h-12 w-12 text-blue-300 dark:text-blue-700 group-hover:scale-110 transition-transform duration-300" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1 pr-2">
                    <h3 className="font-semibold truncate text-gray-900 dark:text-gray-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-mono truncate">
                      {product.sku}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`${STATUS_COLORS[product.status]} font-medium`}
                  >
                    {product.status}
                  </Badge>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      Category
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {product.category}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      Cost
                    </span>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                      ${product.manufacturingCost.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Defect Types:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {product.defectTypes.slice(0, 3).map((defect, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className={`text-xs ${getDefectColor(
                          defect
                        )} font-medium`}
                      >
                        {defect}
                      </Badge>
                    ))}
                    {product.defectTypes.length > 3 && (
                      <Badge
                        variant="outline"
                        className="text-xs bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                      >
                        +{product.defectTypes.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-1 pt-3 border-t dark:border-gray-800">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openDrawer("view", product)}
                    // className="hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                    className="hover:bg-blue-50 text-blue-600 hover:text-blue-700"
                    title="View Details"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openDrawer("edit", product)}
                    className="hover:bg-yellow-50 text-yellow-600 hover:text-yellow-700"
                    // className="hover:bg-yellow-50 dark:hover:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:text-yellow-700 dark:hover:text-yellow-300"
                    title="Edit Product"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  {/* <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedProduct(product);
                      setDeleteDialogOpen(true);
                    }}
                    className="hover:bg-red-50 text-red-600 hover:text-red-700" */}
                    // className="hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                    {/* title="Delete Product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button> */}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Right Drawer */}
      <RightDrawer
        isOpen={drawerMode !== null}
        onClose={closeDrawer}
        title={
          drawerMode === "create"
            ? "Add New Product"
            : drawerMode === "edit"
            ? "Edit Product"
            : "Product Details"
        }
        width="xl"
      >
        {drawerMode === "view" && selectedProduct ? (
          <div className="space-y-6">
            {/* Image Section */}
            <div className="aspect-video bg-gradient-to-br from-blue-50 to-gray-50 dark:from-blue-950/20 dark:to-gray-900 rounded-xl flex items-center justify-center relative overflow-hidden">
              {selectedProduct.image &&
              selectedProduct.image !== "/placeholder.svg" ? (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Boxes className="h-16 w-16 text-blue-300 dark:text-blue-700" />
              )}
              <div className="absolute top-4 right-4">
                <Badge
                  variant="outline"
                  className={`${
                    STATUS_COLORS[selectedProduct.status]
                  } font-medium`}
                >
                  {selectedProduct.status}
                </Badge>
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    SKU
                  </p>
                  <p className="font-mono text-lg font-semibold text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 p-2 rounded">
                    {selectedProduct.sku}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Barcode
                  </p>
                  <p className="font-mono text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 p-2 rounded">
                    {selectedProduct.barcode || "N/A"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Product Name
                </p>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {selectedProduct.name}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Category
                  </p>
                  <Badge
                    variant="secondary"
                    className="text-gray-700 dark:text-gray-300 dark:bg-gray-800"
                  >
                    {selectedProduct.category}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Manufacturing Cost
                  </p>
                  <p className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400">
                    ${selectedProduct.manufacturingCost.toFixed(2)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Defect Types
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.defectTypes.map((defect, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className={`${getDefectColor(defect)} font-medium`}
                    >
                      {defect}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Quality Standards
                </p>
                <p className="text-gray-700 dark:text-gray-300 bg-blue-50 dark:bg-blue-950/30 p-3 rounded-lg border border-blue-100 dark:border-blue-800">
                  {selectedProduct.qualityStandards}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t dark:border-gray-800">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Created
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {new Date(selectedProduct.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Last Updated
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {new Date(selectedProduct.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6 flex justify-center">
              <Button
                onClick={() => openDrawer("edit", selectedProduct)}
                className=" bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600   px-8 py-6 text-md"
                size="lg"
              >
                Edit Product
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Image Upload Section */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Product Image
              </label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-32 h-32 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer w-full h-full flex items-center justify-center"
                    >
                      {imagePreview ? (
                        <div className="relative w-full h-full">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-full object-cover rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={removeImage}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-lg"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : selectedProduct?.image &&
                        selectedProduct.image !== "/placeholder.svg" ? (
                        <div className="relative w-full h-full">
                          <img
                            src={selectedProduct.image}
                            alt={selectedProduct.name}
                            className="w-full h-full object-cover rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={removeImage}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-lg"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="h-8 w-8 text-gray-400 dark:text-gray-600 mx-auto mb-2" />
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Click to upload
                          </p>
                        </div>
                      )}
                      <input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                    Upload Product Image
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    JPG, PNG, GIF, or WebP. Max 2MB.
                  </p>
                  <label htmlFor="image-upload">
                    <div className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600 text-white rounded-lg inline-flex items-center gap-2 cursor-pointer">
                      <Upload className="h-4 w-4" />
                      Choose File
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Product Form */}
            <ProductForm
              product={selectedProduct || undefined}
              onSubmit={handleSubmit}
              onCancel={closeDrawer}
            />
          </div>
        )}
      </RightDrawer>

      {/* Delete Confirmation Dialog
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="dark:bg-gray-900 dark:border-gray-800">
          <AlertDialogHeader>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="h-6 w-6 text-red-600 dark:text-red-600" />
            </div>
            <AlertDialogTitle className="text-center text-xl text-gray-900 dark:text-gray-100">
              Delete Product?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-gray-600 dark:text-gray-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                "{selectedProduct?.name}"
              </span>
              ? This action cannot be undone and all associated data will be
              permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-gray-300">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 dark:from-red-500 dark:to-rose-500 dark:hover:from-red-600 dark:hover:to-rose-600 text-white"
            >
              Delete Product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog> */}
    </div>
  );
}
