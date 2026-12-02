'use client';

import { AlertTriangle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useRevokeStaffAccess } from '@/hooks/use-staff';
import type { StaffMember } from '@/types';

interface RevokeAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: StaffMember | null;
}

export function RevokeAccessDialog({
  open,
  onOpenChange,
  member,
}: RevokeAccessDialogProps) {
  const revokeAccess = useRevokeStaffAccess();

  const handleConfirm = async () => {
    if (!member) return;
    await revokeAccess.mutateAsync(member.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <DialogTitle>Revoke Staff Access</DialogTitle>
          <DialogDescription>
            Are you sure you want to permanently revoke console access for{' '}
            <span className="font-semibold text-[#0F172A]">
              {member?.name}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={revokeAccess.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={revokeAccess.isPending}
          >
            {revokeAccess.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Revoke Access
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
