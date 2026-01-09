import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Product, ProductStatus } from "@/types";

const productSchema = z.object({
  sku: z.string().min(1, "SKU is required").max(50),
  name: z.string().min(1, "Name is required").max(100),
  category: z.string().min(1, "Category is required").max(50),
  defectTypes: z.string().min(1, "At least one defect type is required"),
  qualityStandards: z
    .string()
    .min(1, "Quality standards are required")
    .max(500),
  barcode: z.string().max(50).optional(),
  manufacturingCost: z.number().min(0, "Cost must be positive"),
  status: z.enum(["active", "inactive", "discontinued"]),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: ProductFormData) => void;
  onCancel: () => void;
}

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          sku: product.sku,
          name: product.name,
          category: product.category,
          defectTypes: product.defectTypes.join(", "),
          qualityStandards: product.qualityStandards,
          barcode: product.barcode,
          manufacturingCost: product.manufacturingCost,
          status: product.status,
        }
      : {
          sku: "",
          name: "",
          category: "",
          defectTypes: "",
          qualityStandards: "",
          barcode: "",
          manufacturingCost: 0,
          status: "active" as ProductStatus,
        },
  });

  const status = watch("status");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" {...register("sku")} placeholder="SKU-A1001" />
          {errors.sku && (
            <p className="text-sm text-destructive">{errors.sku.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="barcode">Barcode</Label>
          <Input
            id="barcode"
            {...register("barcode")}
            placeholder="1234567890123"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Product Name</Label>
        <Input
          id="name"
          {...register("name")}
          placeholder="Enter product name"
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            {...register("category")}
            placeholder="Widgets"
          />
          {errors.category && (
            <p className="text-sm text-destructive">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="manufacturingCost">Manufacturing Cost ($)</Label>
          <Input
            id="manufacturingCost"
            type="number"
            step="0.01"
            {...register("manufacturingCost", { valueAsNumber: true })}
            placeholder="25.00"
          />
          {errors.manufacturingCost && (
            <p className="text-sm text-destructive">
              {errors.manufacturingCost.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="defectTypes">Defect Types (comma-separated)</Label>
        <Input
          id="defectTypes"
          {...register("defectTypes")}
          placeholder="scratches, dents, misalignment"
        />
        {errors.defectTypes && (
          <p className="text-sm text-destructive">
            {errors.defectTypes.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="qualityStandards">Quality Standards</Label>
        <Textarea
          id="qualityStandards"
          {...register("qualityStandards")}
          placeholder="Describe quality requirements..."
          rows={3}
        />
        {errors.qualityStandards && (
          <p className="text-sm text-destructive">
            {errors.qualityStandards.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Status</Label>
        <Select
          value={status}
          onValueChange={(value: ProductStatus) => setValue("status", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="discontinued">Discontinued</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 pt-2 justify-center">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="w-35 text-md py-1"
          size="lg"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-35 text-md py-1"
          size="lg"
        >
          {product ? "Update Product" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
