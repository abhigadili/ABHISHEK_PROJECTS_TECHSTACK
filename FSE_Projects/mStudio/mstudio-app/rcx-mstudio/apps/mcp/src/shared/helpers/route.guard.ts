// import { useMemberAccount } from '../../hooks/useMemberAccount';
// import { useNavigate, useParams } from 'react-router-dom';

// /**
//  * Route Guard utility
//  * Checks user permissions for specific routes
//  */
// export const useRouteGuard = () => {
//   const { isAllowed, pathPermissionMap } = useMemberAccount();
//   const navigate = useNavigate();
//   const params = useParams();

//   const canActivate = async (path?: string): Promise<boolean> => {
//     // Get path from current route if not provided
//     const routePath = path || window.location.pathname;
//     const cleanedPath = routePath.replace('/:id', '').split('/').pop() || '';
//     const id = params.id;

//     // Get permission models
//     const model = (pathPermissionMap as any)[cleanedPath];
//     const mcpModel = (pathPermissionMap as any)['main-ui'];

//     try {
//       // First check main UI permission
//       const hasMainUIPermission = await isAllowed(mcpModel);
//       if (!hasMainUIPermission) {
//         return false;
//       }

//       // Then check specific route permission
//       const hasRoutePermission = await isAllowed(model);

//       // Redirect if no permission
//       if (!hasRoutePermission) {
//         if (id) {
//           navigate(`/account/${id}`);
//         } else {
//           navigate('/dashboard');
//         }
//       }

//       return hasRoutePermission;
//     } catch (error) {
//       console.error('Error checking permissions in RouteGuard:', error);
//       return false;
//     }
//   };

//   return { canActivate };
// };

// export default useRouteGuard;

