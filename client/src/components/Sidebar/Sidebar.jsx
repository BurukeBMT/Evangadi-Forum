import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import styles from "./Sidebar.module.css";

const Sidebar = () => {
  const [users, setUsers] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch users from backend API
    axios
      .get("/api/users")
      .then((response) => {
        setUsers(response.data.users);
      })
      .catch((error) => {
        console.error("Error fetching users:", error);
      });
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <div className={styles.sidebar}>
      <nav>
        <ul>
          <li className={isActive("/") ? styles.active : ""}>
            <Link to="/">
              <span role="img" aria-label="home">
                🏠
              </span>{" "}
              Home
            </Link>
          </li>
          <li className={isActive("/questions") ? styles.active : ""}>
            <Link to="/questions">
              <span role="img" aria-label="questions">
                ❓
              </span>{" "}
              Questions
            </Link>
          </li>
          <li className={isActive("/ai-assist") ? styles.active : ""}>
            <Link to="/ai-assist">
              <span role="img" aria-label="ai assist">
                🤖
              </span>{" "}
              AI Assist <span className={styles.labs}>Labs</span>
            </Link>
          </li>
          <li className={isActive("/chat") ? styles.active : ""}>
            <Link to="/chat">
              <span role="img" aria-label="chat">
                💬
              </span>{" "}
              Chat
            </Link>
          </li>
          <li className={isActive("/users") ? styles.active : ""}>
            <Link to="/users">
              <span role="img" aria-label="users">
                👥
              </span>{" "}
              Users
            </Link>
          </li>
          <li>
            <button
              className={styles.chatbotButton}
              onClick={() => {
                // Open chatbot window or navigate to chat page
                navigate("/chatbot");
              }}
            >
              <span role="img" aria-label="chatbot">
                🤖
              </span>{" "}
              Chatbot
            </button>
          </li>
        </ul>
      </nav>
      <div className={styles.userList}>
        <h3>Users</h3>
        <ul>
          {users.map((user) => (
            <li key={user.id}>
              <Link to={`/users/${user.id}`}>{user.username}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
