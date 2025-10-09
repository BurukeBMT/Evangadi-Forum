import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaHome, FaQuestionCircle, FaRobot, FaTags, FaChartBar, FaComments, FaFileAlt, FaUsers, FaBuilding } from "react-icons/fa";
import styles from "./Sidebar.module.css";

const Sidebar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <div className={styles.sidebar}>
      <nav>
        <ul>
          <li className={isActive("/") ? styles.active : ""}>
            <Link to="/">
              <FaHome className={styles.icon} />
              Home
            </Link>
          </li>
          <li className={isActive("/questions") ? styles.active : ""}>
            <Link to="/questions">
              <FaQuestionCircle className={styles.icon} />
              Questions
            </Link>
          </li>
          <li className={isActive("/ai-assist") ? styles.active : ""}>
            <Link to="/ai-assist">
              <FaRobot className={styles.icon} />
              AI Assist <span className={styles.labs}>Labs</span>
            </Link>
          </li>
          <li className={isActive("/tags") ? styles.active : ""}>
            <Link to="/tags">
              <FaTags className={styles.icon} />
              Tags
            </Link>
          </li>
          <li className={isActive("/challenges") ? styles.active : ""}>
            <Link to="/challenges">
              <FaChartBar className={styles.icon} />
              Challenges
            </Link>
          </li>
          <li className={isActive("/chat") ? styles.active : ""}>
            <Link to="/chat">
              <FaComments className={styles.icon} />
              Chat
            </Link>
          </li>
          <li className={isActive("/articles") ? styles.active : ""}>
            <Link to="/articles">
              <FaFileAlt className={styles.icon} />
              Articles
            </Link>
          </li>
          <li className={isActive("/users") ? styles.active : ""}>
            <Link to="/users">
              <FaUsers className={styles.icon} />
              Users
            </Link>
          </li>
          <li className={isActive("/companies") ? styles.active : ""}>
            <Link to="/companies">
              <FaBuilding className={styles.icon} />
              Companies
            </Link>
          </li>
          {/* Removed Chatbot button as per new requirements */}
        </ul>
      </nav>

      {/* Removed Collectives and Teams sections as per user request */}
    </div>
  );
};

export default Sidebar;
