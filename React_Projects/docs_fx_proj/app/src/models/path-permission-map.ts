export interface PathPermissionMap{
    [key: string]: PathAction;
}

export interface PathAction{
    [key: string]: PathPermissions;
}

export interface PathPermissions{
    [key: string]: string[];
}