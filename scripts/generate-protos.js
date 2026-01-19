const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// Ensure output directory exists
const outputDir = path.join(__dirname, "..", "src", "generated");
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const protoDir = path.join(__dirname, "..", "proto");
const protoFiles = ["book.proto", "member.proto", "borrow_return.proto"];

console.log("🔧 Generating gRPC-Web TypeScript clients from proto files...\n");

const protocBinPath = path.join(
  __dirname,
  "..",
  "node_modules",
  "grpc-tools",
  "bin",
  "protoc"
);
const protocGenGrpcWeb = path.join(
  __dirname,
  "..",
  "node_modules",
  ".bin",
  "protoc-gen-grpc-web"
);

protoFiles.forEach((protoFile) => {
  const protoPath = path.join(protoDir, protoFile);

  if (!fs.existsSync(protoPath)) {
    console.warn(`⚠️  Warning: ${protoFile} not found in proto directory`);
    return;
  }

  try {
    console.log(`📦 Processing ${protoFile}...`);

    // Generate JavaScript code using grpc-tools
    const cmd = `${protocBinPath} \
      --js_out=import_style=commonjs,binary:${outputDir} \
      --grpc-web_out=import_style=typescript,mode=grpcwebtext:${outputDir} \
      --plugin=protoc-gen-grpc-web=${protocGenGrpcWeb} \
      --proto_path=${protoDir} \
      ${protoPath}`;

    execSync(cmd, { stdio: "pipe" });

    // Post-process the generated JS files to use ES6 imports
    const baseName = path.basename(protoFile, ".proto");
    const jsFile = path.join(outputDir, `${baseName}_pb.js`);

    if (fs.existsSync(jsFile)) {
      let content = fs.readFileSync(jsFile, "utf8");

      // Replace require statements with imports
      content = content.replace(
        /var jspb = require\('google-protobuf'\);/g,
        "import * as jspb from 'google-protobuf';"
      );

      // Extract package name from proto file
      const protoContent = fs.readFileSync(protoPath, "utf8");
      const packageMatch = protoContent.match(/package\s+([\w.]+);/);
      const packageName = packageMatch ? packageMatch[1] : null;

      // Set up proto namespace based on package name
      let protoInit = "var proto = {};";
      if (packageName) {
        const parts = packageName.split(".");
        let currentPath = "proto";
        for (const part of parts) {
          protoInit += `\n${currentPath}.${part} = ${currentPath}.${part} || {};`;
          currentPath += `.${part}`;
        }
      }

      // Set up proto as a global object that will be exported
      content = content.replace(
        /var goog = jspb;/g,
        `var goog = jspb;\n${protoInit}\nvar global = globalThis;`
      );

      // At the end of the file, replace the goog.object.extend with export
      // or add an export if it doesn't exist
      if (content.includes("goog.object.extend(exports")) {
        content = content.replace(
          /goog\.object\.extend\(exports, proto\.(\w+)\.(\w+)\);/g,
          ""
        );
      }

      // Add export at the end - export both proto namespace and individual classes
      content = content.replace(/export { proto };/g, "");

      // Extract the package name parts to build the export
      if (packageName) {
        const parts = packageName.split(".");
        const namespace = parts.join(".");

        // Find all exported symbols using goog.exportSymbol
        const exportMatches = content.matchAll(
          /goog\.exportSymbol\('proto\.([\w.]+)'/g
        );
        const exports = Array.from(exportMatches).map((match) => {
          const fullPath = match[1];
          const className = fullPath.split(".").pop();
          return { className, fullPath: `proto.${fullPath}` };
        });

        // Build named exports
        if (exports.length > 0) {
          const namedExports = exports
            .map((exp) => `  ${exp.className}`)
            .join(",\n");
          content += `\n// Named exports for gRPC-Web client compatibility\n`;
          content += `const {\n${namedExports}\n} = proto.${namespace};\n\n`;
          content += `export {\n  proto,\n${namedExports}\n};\n`;
        } else {
          content += "\nexport { proto };\n";
        }
      } else {
        content += "\nexport { proto };\n";
      }

      fs.writeFileSync(jsFile, content, "utf8");
      console.log(`   ✓ Converted to ES6 imports`);
    }

    console.log(`✅ Generated ${protoFile}`);
  } catch (error) {
    console.error(`❌ Failed to generate ${protoFile}:`, error.message);
    if (error.stderr) {
      console.error(error.stderr.toString());
    }
  }
});

console.log("\n✨ Proto generation complete!");
console.log(`📁 Output directory: ${outputDir}`);
