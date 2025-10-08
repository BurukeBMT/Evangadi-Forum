const createTables = require('./db/dbSchema');

const mockReq = {};
const mockRes = {
  send: (msg) => console.log(msg),
  status: (code) => ({ send: (msg) => console.log(`Error ${code}: ${msg}`) })
};

createTables(mockReq, mockRes);
