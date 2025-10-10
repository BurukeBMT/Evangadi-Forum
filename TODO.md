# TODO List for Updating and Checking the Entire Project

- [x] Remove unnecessary frontend dependencies from backend/package.json (react, react-dom, react-router-dom)
- [x] Update outdated dependencies in backend/package.json (mysql2 to ^3.15.2, openai to ^6.3.0)
- [x] Run npm install in backend to apply changes
- [x] Update outdated dependencies in client/package.json (@eslint/js to ^9.37.0, @types/react to ^19.2.2, @types/react-dom to ^19.2.1, eslint to ^9.37.0, eslint-plugin-react-hooks to ^7.0.0, react-router-dom to ^7.9.4)
- [x] Run npm install in client to apply changes
- [x] Run npm run lint in client to check for ESLint issues (found 23 issues, mostly unused vars; build succeeded)
- [x] Run npm run build in client to verify build succeeds
- [x] Improve sidebar logic in client/src/App.jsx (use useLocation instead of window.location.pathname)
- [ ] Run npm run dev in backend to start server and check for errors
- [ ] Run npm run dev in client to start frontend
- [ ] Test sidebar visibility: No sidebar on "/", "/users/login", "/users/register"; sidebar on other pages
- [ ] Check chatbot functionality: Ensure Chatbot component renders and interacts with backend API
- [ ] Check tag functionality: Verify tag-related features work (e.g., in questions or answers)
- [ ] Overall check: Login/signup, API calls, no console errors
