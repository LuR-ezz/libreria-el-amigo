const fs = require('fs');

const files = ['src/context/AuthContext.jsx', 'src/context/BooksContext.jsx'];
const target = 'http://localhost:4000';
const replacement = 'import.meta.env.VITE_API_URL || "http://localhost:4000"';

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // We need to carefully replace fetch('http://localhost:4000...')
  // with fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '...')
  
  // Replace simple string fetches
  content = content.replace(/'http:\/\/localhost:4000(\/.*?)'/g, '(import.meta.env.VITE_API_URL || "http://localhost:4000") + \'$1\'');
  
  // Replace template literal fetches
  content = content.replace(/`http:\/\/localhost:4000(\/.*?)`/g, '`${import.meta.env.VITE_API_URL || "http://localhost:4000"}$1`');
  
  fs.writeFileSync(file, content);
  console.log('Updated', file);
});
