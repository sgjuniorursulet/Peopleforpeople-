import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./Footer";

import Home from "./Pages/Home";
import Appointments from "./Pages/Giulia/Appointments";
import Events from "./Pages/Giulia/Events";
import ManageCauses from "./Pages/Giulia/ManageCauses";
import Rewards from "./Pages/Giulia/Rewards";
import Auth from "./Pages/bianca/Auth";
import CreateCause from "./Pages/bianca/Organization/CreateCause.tsx";
import Profile from "./Pages/bianca/Profile.tsx"; // <--- IMPORT THIS

import PrivateRoute from "./components/PrivateRoute";

export default function App() {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Auth />} />

                {/* Shared Private Route: Both donors and orgs can view their profile */}
                <Route
                    path="/profile"
                    element={
                        <PrivateRoute roles={["person", "organization"]}>
                            <Profile />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/appointments"
                    element={
                        <PrivateRoute roles={["person"]}>
                            <Appointments />
                        </PrivateRoute>
                    }
                />

                {/* Organization routes */}
                <Route
                    path="/create-cause"
                    element={
                        <PrivateRoute roles={["organization"]}>
                            <CreateCause />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/manage-causes"
                    element={
                        <PrivateRoute roles={["organization"]}>
                            <ManageCauses />
                        </PrivateRoute>
                    }
                />

                {/* Shared routes */}
                <Route path="/events" element={<Events />} />
                <Route path="/rewards" element={<Rewards />} />
            </Routes>
            <Footer />
        </Router>
    );
}