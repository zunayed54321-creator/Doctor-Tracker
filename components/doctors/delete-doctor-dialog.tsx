'use client';

import { Loader2, AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useDeleteDoctor } from '@/hooks/use-doctors';
import type { Doctor } from '@/types';

interface DeleteDoctorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor: Doctor | null;
  onDeleted?: () => void;
}

export function DeleteDoctorDialog({
  open,
  onOpenChange,
  doctor,
  onDeleted,
}: DeleteDoctorDialogProps) {
  const deleteDoctor = useDeleteDoctor();

  const handleConfirm = async () => {
    if (!doctor) return;
    await deleteDoctor.mutateAsync(doctor.id);
    onOpenChange(false);
    onDeleted?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <DialogTitle>Remove Doctor Record</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove{' '}
            <span className="font-semibold text-[#0F172A]">
              {doctor?.name}
            </span>{' '}
            from the clinical directory? Currently assigned patients will be
            unassigned.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleteDoctor.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={deleteDoctor.isPending}
          >
            {deleteDoctor.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Remove Doctor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
