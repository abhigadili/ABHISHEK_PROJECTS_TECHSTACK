import type { ThemeOptions } from '@mui/material/styles';

export const muiConfig: ThemeOptions = {
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'capitalize',
                    fontFamily: 'inherit',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    borderRadius: '0.5rem',
                    transition: 'background-color 0.2s',
                },
                containedPrimary: {
                    backgroundColor: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-on-primary)',
                    '&:hover': {
                        backgroundColor: 'color-mix(in srgb, var(--md-sys-color-primary) 90%, black)',
                    },
                },
                sizeSmall: {
                    height: '2.25rem',
                    padding: '0.5rem 0.75rem',
                },
                sizeMedium: {
                    height: '2.5rem',
                    padding: '0.5rem 1rem',
                },
                sizeLarge: {
                    height: '2.75rem',
                    padding: '0.75rem 1.5rem',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '0.5rem',
                    },
                },
            },
        },
        MuiSelect: {
            styleOverrides: {
                root: {
                    borderRadius: '0.5rem',
                },
            },
        },
        MuiCheckbox: {
            styleOverrides: {
                root: {
                    color: 'var(--md-sys-color-primary)',
                },
            },
        },
        MuiRadio: {
            styleOverrides: {
                root: {
                    color: 'var(--md-sys-color-primary)',
                },
            },
        },
        MuiSwitch: {
            styleOverrides: {
                root: {
                    '& .MuiSwitch-switchBase.Mui-checked': {
                        color: 'var(--md-sys-color-primary)',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                        backgroundColor: 'var(--md-sys-color-primary)',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '0.75rem',
                    boxShadow: 'var(--md-sys-elevation-1)',
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    borderRadius: '1rem',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: '0.75rem',
                },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: '0.5rem',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: 'var(--md-sys-color-surface)',
                    color: 'var(--md-sys-color-on-surface)',
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    backgroundColor: 'var(--md-sys-color-primary)',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: '0.5rem',
                },
            },
        },
        MuiFab: {
            styleOverrides: {
                root: {
                    backgroundColor: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-on-primary)',
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: '0.25rem',
                    backgroundColor: 'var(--md-sys-color-surface-variant)',
                },
                bar: {
                    backgroundColor: 'var(--md-sys-color-primary)',
                },
            },
        },
        MuiLink: {
            styleOverrides: {
                root: {
                    color: 'var(--md-sys-color-primary)',
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                    color: 'var(--md-sys-color-on-surface)',
                    fontSize: '0.75rem',
                    borderRadius: '0.25rem',
                },
            },
        },
    },
};