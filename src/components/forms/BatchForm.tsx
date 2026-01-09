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
import { Batch, ShiftType, Product, ProductionLine } from "@/types";

const batchSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  lineId: z.string().min(1, "Line is required"),
  targetQuantity: z.number().min(1, "Target quantity must be at least 1"),
  qualityThreshold: z.number().min(0).max(100),
  shift: z.enum(["morning", "evening", "night"]),
  notes: z.string().max(500).optional(),
});

type BatchFormData = z.infer<typeof batchSchema>;

interface BatchFormProps {
  batch?: Batch;
  products: Product[];
  lines: ProductionLine[];
  onSubmit: (data: BatchFormData) => void;
  onCancel: () => void;
}

export function BatchForm({
  batch,
  products,
  lines,
  onSubmit,
  onCancel,
}: BatchFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BatchFormData>({
    resolver: zodResolver(batchSchema),
    defaultValues: batch
      ? {
          productId: batch.productId,
          lineId: batch.lineId,
          targetQuantity: batch.targetQuantity,
          qualityThreshold: batch.qualityThreshold,
          shift: batch.shift,
          notes: batch.notes,
        }
      : {
          productId: "",
          lineId: "",
          targetQuantity: 1000,
          qualityThreshold: 98,
          shift: "morning" as ShiftType,
          notes: "",
        },
  });

  const productId = watch("productId");
  const lineId = watch("lineId");
  const shift = watch("shift");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Product</Label>
        <Select
          value={productId}
          onValueChange={(value) => setValue("productId", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select product" />
          </SelectTrigger>
          <SelectContent>
            {products
              .filter((p) => p.status === "active")
              .map((product) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        {errors.productId && (
          <p className="text-sm text-destructive">{errors.productId.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Production Line</Label>
        <Select
          value={lineId}
          onValueChange={(value) => setValue("lineId", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select line" />
          </SelectTrigger>
          <SelectContent>
            {lines.map((line) => (
              <SelectItem key={line.id} value={line.id}>
                {line.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.lineId && (
          <p className="text-sm text-destructive">{errors.lineId.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="targetQuantity">Target Quantity</Label>
          <Input
            id="targetQuantity"
            type="number"
            {...register("targetQuantity", { valueAsNumber: true })}
            placeholder="1000"
          />
          {errors.targetQuantity && (
            <p className="text-sm text-destructive">
              {errors.targetQuantity.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="qualityThreshold">Quality Threshold (%)</Label>
          <Input
            id="qualityThreshold"
            type="number"
            {...register("qualityThreshold", { valueAsNumber: true })}
            placeholder="98"
          />
          {errors.qualityThreshold && (
            <p className="text-sm text-destructive">
              {errors.qualityThreshold.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Shift</Label>
        <Select
          value={shift}
          onValueChange={(value: ShiftType) => setValue("shift", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select shift" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="morning">Morning (6AM - 2PM)</SelectItem>
            <SelectItem value="evening">Evening (2PM - 10PM)</SelectItem>
            <SelectItem value="night">Night (10PM - 6AM)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea
          id="notes"
          {...register("notes")}
          placeholder="Add any notes about this batch..."
          rows={3}
        />
      </div>

      <div className="flex gap-3 pt-2 justify-center">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="w-35 text-md py-1"
          size="md"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-35 text-md py-1"
          size="md"
        >
          {batch ? "Update Batch" : "Create Batch"}
        </Button>
      </div>
    </form>
  );
}
