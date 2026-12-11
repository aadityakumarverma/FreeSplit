import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DialogAction,
  DialogTone,
  ThemedDialog,
} from './ThemedDialog';

export interface DialogOptions {
  title: string;
  subtitle?: string;
  message?: string;
  tone?: DialogTone;
  actions?: DialogAction[];
  dismissible?: boolean;
}

interface DialogContextValue {
  showDialog: (options: DialogOptions) => void;
  hideDialog: () => void;
}

type ImperativeDialogHandler = (options: DialogOptions) => void;
let activeDialogHandler: ImperativeDialogHandler | null = null;

export function showAppDialog(options: DialogOptions): void {
  if (activeDialogHandler) {
    activeDialogHandler(options);
  } else {
    console.warn('[ThemedDialog] No active DialogProvider mounted for:', options.title);
  }
}

const DialogContext = createContext<DialogContextValue | null>(null);

export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [dialogOptions, setDialogOptions] = useState<DialogOptions | null>(
    null,
  );

  const showDialog = useCallback((options: DialogOptions) => {
    setDialogOptions(options);
  }, []);

  const hideDialog = useCallback(() => {
    setDialogOptions(null);
  }, []);

  useEffect(() => {
    activeDialogHandler = showDialog;
    return () => {
      if (activeDialogHandler === showDialog) {
        activeDialogHandler = null;
      }
    };
  }, [showDialog]);

  const value = useMemo(
    () => ({ showDialog, hideDialog }),
    [showDialog, hideDialog],
  );

  return (
    <DialogContext.Provider value={value}>
      {children}
      <ThemedDialog
        visible={Boolean(dialogOptions)}
        title={dialogOptions?.title || ''}
        subtitle={dialogOptions?.subtitle}
        message={dialogOptions?.message}
        tone={dialogOptions?.tone}
        actions={dialogOptions?.actions}
        dismissible={dialogOptions?.dismissible}
        onDismiss={hideDialog}
      />
    </DialogContext.Provider>
  );
};

export function useDialog(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (ctx) {
    return ctx;
  }
  return {
    showDialog: showAppDialog,
    hideDialog: () => {},
  };
}

/**
 * Self-contained dialog hook for screens/modals so they work identically
 * both inside DialogProvider and when rendered standalone in unit tests.
 */
export function useLocalDialog(inline = false) {
  const [options, setOptions] = useState<DialogOptions | null>(null);

  const showDialog = useCallback((next: DialogOptions) => {
    setOptions(next);
  }, []);

  const hideDialog = useCallback(() => {
    setOptions(null);
  }, []);

  const dialogElement = (
    <ThemedDialog
      visible={Boolean(options)}
      title={options?.title || ''}
      subtitle={options?.subtitle}
      message={options?.message}
      tone={options?.tone}
      actions={options?.actions}
      dismissible={options?.dismissible}
      inline={inline}
      onDismiss={hideDialog}
    />
  );

  return { showDialog, hideDialog, dialogElement };
}
