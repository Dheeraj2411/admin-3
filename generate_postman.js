import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_ROOT = path.join(process.cwd(), 'src', 'app', 'api');
const OUTPUT_FILE = 'postman_collection.json';

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);

  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    if (fs.statSync(dirPath + '/' + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + '/' + file, arrayOfFiles);
    } else {
      if (file === 'route.ts' || file === 'route.js') {
        arrayOfFiles.push(path.join(dirPath, file));
      }
    }
  });

  return arrayOfFiles;
}

function parseRouteFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const methods = [];
  
  if (content.match(/export\s+async\s+function\s+GET/)) methods.push('GET');
  if (content.match(/export\s+async\s+function\s+POST/)) methods.push('POST');
  if (content.match(/export\s+async\s+function\s+PUT/)) methods.push('PUT');
  if (content.match(/export\s+async\s+function\s+DELETE/)) methods.push('DELETE');
  if (content.match(/export\s+async\s+function\s+PATCH/)) methods.push('PATCH');

  return methods;
}

function convertPathToUrl(filePath) {
  let relativePath = path.relative(path.join(process.cwd(), 'src', 'app'), filePath);
  // Remove 'route.ts' or 'route.js'
  relativePath = path.dirname(relativePath);
  // Replace backslashes with forward slashes
  let urlPath = relativePath.replace(/\\/g, '/');
  
  // Handle dynamic segments [id] -> :id
  urlPath = urlPath.replace(/\[([^\]]+)\]/g, ':$1');
  
  return '/' + urlPath;
}

function generateCollection() {
  const files = getAllFiles(API_ROOT);
  const items = [];

  files.forEach(filePath => {
    const methods = parseRouteFile(filePath);
    const urlPath = convertPathToUrl(filePath);
    
    methods.forEach(method => {
      const item = {
        name: `${method} ${urlPath}`,
        request: {
          method: method,
          header: [],
          url: {
            raw: `{{base_url}}${urlPath}`,
            host: ["{{base_url}}"],
            path: urlPath.split('/').filter(Boolean).map(segment => {
                if (segment.startsWith(':')) {
                    return segment; 
                }
                return segment;
            }),
            variable: []
          }
        }
      };

      // Extract variables from path
      const pathVariables = urlPath.match(/:([a-zA-Z0-9_]+)/g);
      if (pathVariables) {
          item.request.url.variable = pathVariables.map(v => ({
              key: v.substring(1),
              value: ""
          }));
      }

      items.push(item);
    });
  });

  const collection = {
    info: {
      name: "Admin-3 API",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    item: items,
    variable: [
        {
            key: "base_url",
            value: "http://localhost:3000",
            type: "string"
        }
    ]
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(collection, null, 2));
  console.log(`Generated collection with ${items.length} requests at ${OUTPUT_FILE}`);
}

generateCollection();
