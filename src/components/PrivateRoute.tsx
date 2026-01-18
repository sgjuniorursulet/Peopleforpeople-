// src/components/PrivateRoute.tsx
import {type JSX} from "react";
import { Navigate } from "react-router-dom";

type PrivateRouteProps = {
    children: JSX.Element;
    roles?: string[]; // allowed roles
};

export default function PrivateRoute({ children, roles }: PrivateRouteProps) {
    const storedUser = localStorage.getItem("loggedInUser");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!user) return <Navigate to="/login" replace />; // not logged in

    if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />; // role not allowed

    return children;
}
