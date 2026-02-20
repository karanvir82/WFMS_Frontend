export interface SlideInFormProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  onSubmit?: () => void;
  submitText?: string;
  cancelText?: string;
  onTitleClick?: () => void;
  hideFooter?: boolean;
}
