#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { Tools } from "./mcp/Tools.js";

// Create an MCP server
const server = new McpServer(
  {
    name: "Linkedin",
    version: "0.1.0",
  },
  {
    capabilities: { tools: { listChanged: true } },
    instructions:
      "This MCP server can help with LinkedIn related tasks. It can get informations on the currently logged in user and create posts on his behalf.",
  }
);

const tools = new Tools();

// For stdio transport, we need to handle authentication differently
// We'll expect environment variables for LinkedIn tokens
const linkedinAccessToken = process.env.LINKEDIN_ACCESS_TOKEN;
const linkedinRefreshToken = process.env.LINKEDIN_REFRESH_TOKEN;

if (!linkedinAccessToken) {
  console.error("ERROR: LINKEDIN_ACCESS_TOKEN environment variable is required");
  process.exit(1);
}

const linkedinTokens = {
  accessToken: linkedinAccessToken,
  refreshToken: linkedinRefreshToken || "",
  expiresAt: null,
};

server.tool(
  "user-info",
  "Get information about currently logged in LinkedIn user",
  async () => {
    return tools.userInfo(linkedinTokens);
  }
);

server.tool(
  "create-post",
  "Create a new post on LinkedIn",
  { content: z.string() },
  async ({ content }) => {
    return tools.createPost({ content }, linkedinTokens);
  }
);

// Start the server with stdio transport
const transport = new StdioServerTransport();
server.connect(transport).catch(console.error);