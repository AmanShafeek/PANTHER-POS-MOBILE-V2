import { SupabaseService, Product } from "@/services/SupabaseService";

/**
 * PantherAI local intent engine.
 * Processes natural language queries and routes to appropriate handlers.
 */

interface IntentResult {
  intent: string;
  confidence: number;
  response: string;
  data?: any;
  widget?: "sales" | "stock" | "customer" | "product-list" | "chart" | null;
}

// Intent patterns for local matching (no network needed)
const INTENT_PATTERNS: { pattern: RegExp; intent: string; handler: (match: RegExpMatchArray) => Promise<IntentResult> }[] = [
  // Sales queries
  {
    pattern: /(?:today(?:'s)?|daily)?\s*(?:total\s+)?sales|how\s+much\s+(?:sold|sale)|revenue\s+today/i,
    intent: "sales_today",
    handler: async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const stats = await SupabaseService.fetchSalesStats(today, today);
        return {
          intent: "sales_today",
          confidence: 0.95,
          response: `📊 **Today's Sales Summary**\n\n• Total Revenue: ₹${stats.totalSales.toLocaleString()}\n• Transactions: ${stats.totalBills}\n• GST Collected: ₹${stats.totalGst.toLocaleString()}\n• Discounts Given: ₹${stats.totalDiscount.toLocaleString()}`,
          data: stats,
          widget: "sales",
        };
      } catch {
        return { intent: "sales_today", confidence: 0.9, response: "I couldn't fetch today's sales data. Please check your internet connection.", widget: null };
      }
    },
  },

  // Stock check
  {
    pattern: /(?:stock|inventory|quantity)\s+(?:of|for|check)?\s*(.+?)(?:\?|$)/i,
    intent: "stock_check",
    handler: async (match) => {
      const query = match[1]?.trim();
      if (!query) return { intent: "stock_check", confidence: 0.5, response: "What product would you like to check?", widget: null };

      try {
        const products = await SupabaseService.fetchProducts(500);
        const found = products.filter((p: Product) =>
          p.name.toLowerCase().includes(query.toLowerCase())
        );

        if (found.length === 0) {
          return { intent: "stock_check", confidence: 0.8, response: `No products found matching "${query}".`, widget: null };
        }

        const lines = found.slice(0, 5).map((p: Product) => {
          const status = p.stock <= 0 ? "🔴 Out of Stock" : p.stock <= 10 ? "🟡 Low Stock" : "🟢 In Stock";
          return `• **${p.name}**: ${p.stock} ${p.unit || "pcs"} ${status}`;
        });

        return {
          intent: "stock_check",
          confidence: 0.95,
          response: `📦 **Stock Report** for "${query}":\n\n${lines.join("\n")}`,
          data: found.slice(0, 5),
          widget: "stock",
        };
      } catch {
        return { intent: "stock_check", confidence: 0.8, response: "Couldn't check stock. Is the database connected?", widget: null };
      }
    },
  },

  // Low stock items
  {
    pattern: /low\s+stock|out\s+of\s+stock|reorder|stock\s+alert/i,
    intent: "low_stock",
    handler: async () => {
      try {
        const products = await SupabaseService.fetchProducts(500);
        const low = products.filter((p: Product) => p.stock <= 10).sort((a: Product, b: Product) => a.stock - b.stock);

        if (low.length === 0) {
          return { intent: "low_stock", confidence: 0.95, response: "✅ Great news! No products are running low on stock.", widget: null };
        }

        const lines = low.slice(0, 8).map((p: Product) => {
          const emoji = p.stock <= 0 ? "🔴" : "🟡";
          return `${emoji} **${p.name}**: ${p.stock} ${p.unit || "pcs"} remaining`;
        });

        return {
          intent: "low_stock",
          confidence: 0.95,
          response: `⚠️ **Low Stock Alert** (${low.length} items)\n\n${lines.join("\n")}${low.length > 8 ? `\n\n...and ${low.length - 8} more` : ""}`,
          data: low,
          widget: "product-list",
        };
      } catch {
        return { intent: "low_stock", confidence: 0.8, response: "Couldn't fetch stock data right now.", widget: null };
      }
    },
  },

  // Top sellers
  {
    pattern: /top\s+sell|best\s+sell|most\s+sold|popular\s+products/i,
    intent: "top_sellers",
    handler: async () => {
      try {
        const top = await SupabaseService.fetchTopProducts(5);
        if (top.length === 0) {
          return { intent: "top_sellers", confidence: 0.9, response: "No sales data yet to determine top sellers.", widget: null };
        }

        const lines = top.map((p, i) => `${i + 1}. **${p.name}** — ${p.totalQty} sold (₹${p.totalRevenue.toLocaleString()})`);
        return {
          intent: "top_sellers",
          confidence: 0.95,
          response: `🏆 **Top Selling Products**\n\n${lines.join("\n")}`,
          data: top,
          widget: "chart",
        };
      } catch {
        return { intent: "top_sellers", confidence: 0.8, response: "Couldn't compute top sellers right now.", widget: null };
      }
    },
  },

  // Customer count/info
  {
    pattern: /(?:how\s+many|total|count)\s+customers?|customer\s+(?:count|total)/i,
    intent: "customer_count",
    handler: async () => {
      try {
        const customers = await SupabaseService.fetchCustomers(9999);
        const withDues = customers.filter(c => c.balance > 0);
        const totalDues = withDues.reduce((acc, c) => acc + c.balance, 0);

        return {
          intent: "customer_count",
          confidence: 0.95,
          response: `👥 **Customer Overview**\n\n• Total Customers: ${customers.length}\n• With Outstanding Dues: ${withDues.length}\n• Total Receivable: ₹${totalDues.toLocaleString()}`,
          data: { total: customers.length, withDues: withDues.length, totalDues },
          widget: "customer",
        };
      } catch {
        return { intent: "customer_count", confidence: 0.8, response: "Couldn't fetch customer data.", widget: null };
      }
    },
  },

  // Product count
  {
    pattern: /(?:how\s+many|total|count)\s+products?|product\s+(?:count|total)|inventory\s+count/i,
    intent: "product_count",
    handler: async () => {
      try {
        const products = await SupabaseService.fetchProducts(9999);
        const outOfStock = products.filter((p: Product) => p.stock <= 0).length;
        const lowStock = products.filter((p: Product) => p.stock > 0 && p.stock <= 10).length;

        return {
          intent: "product_count",
          confidence: 0.95,
          response: `📦 **Inventory Summary**\n\n• Total Products: ${products.length}\n• Out of Stock: ${outOfStock}\n• Low Stock (≤10): ${lowStock}\n• In Stock: ${products.length - outOfStock}`,
          widget: "stock",
        };
      } catch {
        return { intent: "product_count", confidence: 0.8, response: "Couldn't fetch product data.", widget: null };
      }
    },
  },

  // Greetings
  {
    pattern: /^(hi|hello|hey|good\s+morning|good\s+afternoon|good\s+evening)\b/i,
    intent: "greeting",
    handler: async () => {
      const hour = new Date().getHours();
      const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      return {
        intent: "greeting",
        confidence: 1,
        response: `${greeting}! 👋 I'm your PantherPOS assistant. I can help you with:\n\n• 📊 Sales reports — "Today's sales"\n• 📦 Stock checks — "Stock of product name"\n• ⚠️ Low stock alerts — "Low stock items"\n• 🏆 Top products — "Best sellers"\n• 👥 Customer info — "Total customers"\n\nWhat would you like to know?`,
        widget: null,
      };
    },
  },

  // Help
  {
    pattern: /^(help|what\s+can\s+you|commands?|features?)\b/i,
    intent: "help",
    handler: async () => ({
      intent: "help",
      confidence: 1,
      response: `🤖 **PantherAI Commands**\n\n**Sales & Revenue:**\n• "Today's sales" — Daily revenue summary\n• "This week's revenue" — Weekly stats\n\n**Inventory:**\n• "Stock of [product]" — Check specific stock\n• "Low stock items" — Items needing reorder\n• "How many products" — Inventory overview\n\n**Customers:**\n• "Total customers" — Customer overview\n• "Customers with dues" — Outstanding balances\n\n**Analytics:**\n• "Top sellers" — Best selling products\n• "Payment breakdown" — Mode-wise splits`,
      widget: null,
    }),
  },
];

/**
 * Process a natural language query through the local intent engine.
 * Falls back to a generic response if no pattern matches.
 */
export async function processQuery(query: string): Promise<IntentResult> {
  const trimmed = query.trim();

  for (const { pattern, handler } of INTENT_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match) {
      return handler(match);
    }
  }

  // No match — return generic
  return {
    intent: "unknown",
    confidence: 0,
    response: `I'm not sure I understand "${trimmed}". Try asking me about:\n\n• Today's sales\n• Stock of a specific product\n• Low stock items\n• Top selling products\n• Customer count`,
    widget: null,
  };
}
