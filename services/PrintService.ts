import * as Print from 'expo-print';
import { Bill } from './SupabaseService';

export const PrintService = {
  /**
   * Generates a thermal-style HTML receipt for a given bill.
   */
  generateReceiptHtml(bill: Bill): string {
    const itemsHtml = bill.items.map(item => `
      <tr style="border-bottom: 1px dotted #ccc;">
        <td style="padding: 6px 0; font-size: 14px;">
          ${item.name}<br/>
          <span style="font-size: 12px; color: #666;">${item.qty} x ${item.price.toFixed(2)}</span>
        </td>
        <td style="text-align: right; vertical-align: top; padding: 6px 0; font-size: 14px; font-weight: bold;">
          ₹${item.total.toFixed(2)}
        </td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            @page { margin: 0; }
            body { 
              font-family: 'Courier New', Courier, monospace; 
              padding: 15px; 
              width: 80mm; 
              margin: 0 auto;
              background-color: #fff;
            }
            .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #000; padding-bottom: 10px; }
            .title { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
            .subtitle { font-size: 14px; color: #444; }
            .bill-info { margin-bottom: 15px; font-size: 13px; line-height: 1.4; }
            table { width: 100%; border-collapse: collapse; }
            .summary { margin-top: 15px; border-top: 1px solid #000; padding-top: 10px; }
            .summary td { padding: 4px 0; font-size: 14px; }
            .total-row { font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px; }
            .mode-info { text-align: center; margin-top: 15px; font-weight: bold; font-size: 14px; border: 1px solid #000; padding: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; font-style: italic; color: #555; }
            .barcode { font-size: 10px; text-align: center; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">PANTHER POS</div>
            <div class="subtitle">Premium Billing Solution</div>
            <div class="subtitle">+91 98765 43210 | support@panther.com</div>
          </div>
          
          <div class="bill-info">
            <strong>Bill No:</strong> ${bill.billNo}<br/>
            <strong>Date:</strong> ${bill.date} ${bill.time}<br/>
            <strong>Customer:</strong> ${bill.customerName || 'Walk-in'}<br/>
            ${bill.customerPhone ? `<strong>Phone:</strong> ${bill.customerPhone}<br/>` : ''}
          </div>

          <table>
            <thead>
              <tr style="border-bottom: 1px solid #000;">
                <th style="text-align: left; padding: 5px 0;">Item</th>
                <th style="text-align: right; padding: 5px 0;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="summary">
            <table>
              <tr><td>Subtotal</td><td style="text-align: right;">₹${bill.subtotal.toFixed(2)}</td></tr>
              <tr><td>GST (CGST+SGST)</td><td style="text-align: right;">₹${bill.gst.toFixed(2)}</td></tr>
              ${bill.discount > 0 ? `<tr style="color: green;"><td>Discount</td><td style="text-align: right;">-₹${bill.discount.toFixed(2)}</td></tr>` : ''}
              <tr class="total-row"><td>GRAND TOTAL</td><td style="text-align: right;">₹${bill.total.toFixed(2)}</td></tr>
            </table>
          </div>

          <div class="mode-info">PAID BY ${bill.paymentMode}</div>
          
          <div class="footer">
            --- Thank You for Shopping! ---<br/>
            No returns on discounted items.<br/>
            System Generated Receipt.
          </div>

          <div class="barcode">
            |||| || ||||| || ||||||<br/>
            *${bill.billNo}*
          </div>
        </body>
      </html>
    `;
  },

  /**
   * Opens the system print dialog with the generated receipt.
   */
  async printBill(bill: Bill) {
    const html = this.generateReceiptHtml(bill);
    try {
      await Print.printAsync({
        html,
        width: 302, // 80mm in points (~72 dpi)
      });
    } catch (error) {
      console.error('Print Error:', error);
      throw error;
    }
  }
};
