import { useContext, useState, useEffect, useCallback } from "react";
import { UserContext } from "./context/UserProvider";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import axiosInstance from "./API/axios";
import ProtectedRoute from "./context/ProtectedRoutes";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import Chatbot from "./components/Chatbot/Chatbot";
import LandingPage from "./pages/LandingPage/LandingPage";
import HomePage from "./components/HomePage/Homepage";
import AskQuestion from "./pages/AskQuestion/AskQuestion";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail";
import Login from "./pages/Login/Login";
import SignUp from "./pages/SignUp/SignUp";
import { jwtDecode } from "jwt-decode";

import Sidebar from "./components/Sidebar/Sidebar";  // Added missing import

import HowItWorks from "./pages/HowItWorks/HowItWorks";
import ForgetPassword from "./pages/ForgetPassword/ForgetPassword";
import EditQuestion from "./pages/EditQuestion/EditQuestion";
import EditAnswer from "./pages/EditAnswer/EditAnswer";

import Tags from "./pages/Tags/Tags";
import TagDetail from "./pages/TagDetail/TagDetail";

function App() {
  const [user, setUser] = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const location = useLocation();
  // Removed unused navigate to fix ESLint warning

  function isTokenExpired(token) {
    try {
      const decoded = jwtDecode(token);
      return decoded.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  const checkUser = useCallback(async () => {
    if (!token || isTokenExpired(token)) {
      localStorage.removeItem("token");
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      await axiosInstance.get("/users/check", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const decoded = jwtDecode(token);
      setUser({
        user_id: decoded.userid,
        user_name: decoded.username,
        token: token,
      });
    } catch {
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token, setUser]);

  useEffect(() => {
    if (token) {
      checkUser();
    } else {
      setLoading(false);
      setUser(null);
    }
  }, [token, checkUser, setUser]);

  useEffect(() => {
    if (user) {
      console.log("🔄 App - User context updated:", user);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="loader">
        <span>Loading...</span>
      </div>
    );
  }

  // Determine if sidebar and footer should be shown
  const hideSidebarPaths = ["/users/login", "/users/register", "/"];
  const shouldShowSidebar = !hideSidebarPaths.includes(location.pathname);

  const hideFooterPaths = []; // Show footer on all pages including login and signup

  const shouldShowFooter = !hideFooterPaths.includes(location.pathname);

  return (
    <div className="app-layout" style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <div style={{ display: "flex", flex: 1 }}>
        {shouldShowSidebar && <Sidebar />}
        <div
          className="app-content"
          style={{ flex: 1 }}
        >
          <Routes>
            {/* Public Routes - Redirect to home if logged in */}
            <Route
              path="/"
              element={token ? <Navigate to="/home" /> : <LandingPage />}
            />
            <Route
              path="/users/login"
              element={token ? <Navigate to="/home" /> : <Login />}
            />
            <Route
              path="/users/register"
              element={token ? <Navigate to="/home" /> : <SignUp />}
            />
            <Route
              path="/forget-password"
              element={token ? <Navigate to="/home" /> : <ForgetPassword />}
            />
            <Route path="/how-it-works" element={<HowItWorks />} />

            {/* Protected Routes - Require authentication */}
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tags"
              element={
                <ProtectedRoute>
                  <Tags />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tags/:tag_name"
              element={
                <ProtectedRoute>
                  <TagDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/questions/:question_id"
              element={
                <ProtectedRoute>
                  <QuestionDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ask"
              element={
                <ProtectedRoute>
                  <AskQuestion />
                </ProtectedRoute>
              }
            />
            {/* Add Edit Routes */}
            <Route
              path="/edit-question/:question_id"
              element={
                <ProtectedRoute>
                  <EditQuestion />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-answer/:answer_id"
              element={
                <ProtectedRoute>
                  <EditAnswer />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </div>
      {shouldShowFooter && <Footer />}
      {/* Show chatbot only when user is logged in */}
      {token && <Chatbot />}
    </div>
  );
}

export default App;
