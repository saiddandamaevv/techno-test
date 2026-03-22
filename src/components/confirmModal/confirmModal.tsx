import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box } from '@mui/material';

interface ConfirmModalProps {
  open: boolean;
  filmTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({ open, filmTitle, onConfirm, onCancel }: ConfirmModalProps) {
  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          Добавить в избранное
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Typography>
          Вы действительно хотите добавить фильм <strong>"{filmTitle}"</strong> в избранное?
        </Typography>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onCancel} color="inherit">
          Отмена
        </Button>
        <Button onClick={onConfirm} variant="contained" color="primary" autoFocus>
          Добавить
        </Button>
      </DialogActions>
    </Dialog>
  );
}