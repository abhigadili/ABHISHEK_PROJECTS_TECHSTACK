import { useRef, useCallback } from 'react';

type SidenavRef = {
  open: () => void;
  close: () => void;
  toggle: () => void;
};

type TemplateRef = any;

export const useSidenav = () => {
  const panel = useRef<SidenavRef | null>(null);
  const vcf = useRef<any>(null);
  const sideNavInListeners = useRef<((data: any) => void)[]>([]);

  const setPanel = useCallback((sidenav: SidenavRef): void => {
    panel.current = sidenav;
  }, []);

  const setContentVcf = useCallback((viewContainerRef: any): void => {
    vcf.current = viewContainerRef;
  }, []);

  const createView = useCallback((template: TemplateRef): void => {
    if (vcf.current) {
      vcf.current.clear();
      vcf.current.createEmbeddedView(template);
    }
  }, []);

  const open = useCallback((template: TemplateRef): void => {
    createView(template);
    if (panel.current) {
      return panel.current.open();
    }
  }, [createView]);

  const close = useCallback((tabName?: string): void => {
    if (tabName) {
      setSideNavIn(tabName);
    }
    if (panel.current) {
      return panel.current.close();
    }
  }, []);

  const toggle = useCallback((): void => {
    if (panel.current) {
      return panel.current.toggle();
    }
  }, []);

  const setSideNavIn = useCallback((tabName: string): void => {
    sideNavInListeners.current.forEach(listener => listener({ tabName }));
  }, []);

  const getSideNavIn = useCallback(() => {
    return {
      subscribe: (callback: (data: any) => void) => {
        sideNavInListeners.current.push(callback);

        return {
          unsubscribe: () => {
            const index = sideNavInListeners.current.indexOf(callback);
            if (index > -1) {
              sideNavInListeners.current.splice(index, 1);
            }
          }
        };
      }
    };
  }, []);

  const isOpened = useCallback((): boolean => {
    return panel.current ? (panel.current as any).opened || false : false;
  }, []);

  return {
    setPanel,
    setContentVcf,
    open,
    close,
    toggle,
    setSideNavIn,
    getSideNavIn,
    isOpened
  };
};

