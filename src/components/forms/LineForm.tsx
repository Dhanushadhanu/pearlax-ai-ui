import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ProductionLine, LineStatus } from '@/types';

const lineSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  speed: z.number().min(1, 'Speed must be at least 1'),
  location: z.string().min(1, 'Location is required').max(200),
  status: z.enum(['running', 'idle']),
  capacity: z.number().min(1, 'Capacity must be at least 1'),
});

type LineFormData = z.infer<typeof lineSchema>;

interface LineFormProps {
  line?: ProductionLine;
  onSubmit: (data: LineFormData) => void;
  onCancel: () => void;
}

export function LineForm({ line, onSubmit, onCancel }: LineFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LineFormData>({
    resolver: zodResolver(lineSchema),
    defaultValues: line
      ? {
          name: line.name,
          speed: line.speed,
          location: line.location,
          status: line.status,
          capacity: line.capacity,
        }
      : {
          name: '',
          speed: 100,
          location: '',
          status: 'idle' as LineStatus,
          capacity: 6000,
        },
  });

  const status = watch('status');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Line Name</Label>
        <Input
          id="name"
          {...register('name')}
          placeholder="Enter line name"
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="speed">Speed (ppm)</Label>
          <Input
            id="speed"
            type="number"
            {...register('speed', { valueAsNumber: true })}
            placeholder="100"
          />
          {errors.speed && (
            <p className="text-sm text-destructive">{errors.speed.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="capacity">Capacity (per hour)</Label>
          <Input
            id="capacity"
            type="number"
            {...register('capacity', { valueAsNumber: true })}
            placeholder="6000"
          />
          {errors.capacity && (
            <p className="text-sm text-destructive">{errors.capacity.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          {...register('location')}
          placeholder="Building 1 - Zone A"
        />
        {errors.location && (
          <p className="text-sm text-destructive">{errors.location.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Status</Label>
        <Select
          value={status}
          onValueChange={(value: LineStatus) => setValue('status', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="idle">Idle</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 pt-2 justify-center">
        <Button type="button" variant="outline" onClick={onCancel} className="w-35 text-md py-1"
    size="lg">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="w-35 text-md py-1"
    size="lg">
          {line ? 'Update Line' : 'Create Line'}
        </Button>
      </div>
    </form>
  );
}
