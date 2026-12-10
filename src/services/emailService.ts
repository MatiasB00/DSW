type OrderEmailItem = {
  IDProducto: number;
  nombre: string;
  cantidad: number;
  precio: number;
  subtotal: unknown;
};

export type OrderSummaryForEmail =
  | {
    IDPedido: number;
    fecha: Date | string;
    estado: string;
    total: unknown;
    tipo: 'insumo';
    items: OrderEmailItem[];
  }
  | {
    IDPedido: number;
    fecha: Date | string;
    estado: string;
    total: unknown;
    tipo: 'impresion';
    cantCopias: number;
    faz: string;
    tamanio: string;
    tipoColor: string;
    observacion?: string | null;
    impresionSubtotal: unknown;
  };

export interface EmailRecipient {
  email: string;
  firstName: string;
  lastName: string;
}

export interface SendOrderEmailOptions {
  fileName?: string;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(value: unknown): string {
  const num = Number(value ?? 0);
  return `$${num.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: Date | string): string {
  return new Date(value).toLocaleString('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  });
}

function buildOrderDetailsHtml(
  order: OrderSummaryForEmail,
  options?: SendOrderEmailOptions,
): string {
  if (order.tipo === 'insumo') {
    const rows = order.items
      .map(
        (item) => `
          <tr>
            <td style="padding: 12px 6px 12px 0; border-bottom: 1px solid #ebdcd0; color: #2b211b; vertical-align: top; word-break: break-word;">
              <div style="font-weight: 700; font-size: 14px; line-height: 1.35;">${escapeHtml(item.nombre)}</div>
              <div style="margin-top: 3px; font-size: 12px; color: #736257;">${item.cantidad} u. &times; ${formatMoney(item.precio)}</div>
            </td>
            <td style="width: 36%; padding: 12px 0 12px 6px; border-bottom: 1px solid #ebdcd0; text-align: right; font-weight: 700; font-size: 14px; color: #2b211b; vertical-align: top; white-space: nowrap;">
              ${formatMoney(item.subtotal)}
            </td>
          </tr>`,
      )
      .join('');

    return `
      <table style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-top: 16px;">
        <thead>
          <tr style="background-color: #faf6f0;">
            <th style="padding: 8px 6px 8px 4px; text-align: left; border-bottom: 2px solid #ebdcd0; font-size: 12px; color: #736257; text-transform: uppercase; letter-spacing: 0.03em;">Producto</th>
            <th style="width: 36%; padding: 8px 4px 8px 6px; text-align: right; border-bottom: 2px solid #ebdcd0; font-size: 12px; color: #736257; text-transform: uppercase; letter-spacing: 0.03em;">Subtotal</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  const fileRow = options?.fileName?.trim()
    ? `<tr>
         <td style="width: 42%; padding: 8px 8px 8px 0; color: #736257; border-bottom: 1px solid #ebdcd0; vertical-align: top;">Archivo PDF</td>
         <td style="padding: 8px 0; color: #2b211b; font-weight: 700; text-align: right; border-bottom: 1px solid #ebdcd0; word-break: break-word; overflow-wrap: anywhere;">${escapeHtml(options.fileName.trim())}</td>
       </tr>`
    : '';

  const observationRow = order.observacion?.trim()
    ? `<tr>
         <td style="width: 42%; padding: 8px 8px 8px 0; color: #736257; border-bottom: 1px solid #ebdcd0; vertical-align: top;">Observaciones</td>
         <td style="padding: 8px 0; color: #2b211b; text-align: right; border-bottom: 1px solid #ebdcd0; word-break: break-word; overflow-wrap: anywhere;">${escapeHtml(order.observacion.trim())}</td>
       </tr>`
    : '';

  return `
    <table style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-top: 16px; font-size: 14px;">
      <tbody>
        ${fileRow}
        <tr>
          <td style="width: 42%; padding: 8px 8px 8px 0; color: #736257; border-bottom: 1px solid #ebdcd0;">Tamaño</td>
          <td style="padding: 8px 0; color: #2b211b; font-weight: 700; text-align: right; border-bottom: 1px solid #ebdcd0;">${escapeHtml(order.tamanio)}</td>
        </tr>
        <tr>
          <td style="width: 42%; padding: 8px 8px 8px 0; color: #736257; border-bottom: 1px solid #ebdcd0;">Tipo de color</td>
          <td style="padding: 8px 0; color: #2b211b; font-weight: 700; text-align: right; border-bottom: 1px solid #ebdcd0; text-transform: capitalize;">${escapeHtml(order.tipoColor)}</td>
        </tr>
        <tr>
          <td style="width: 42%; padding: 8px 8px 8px 0; color: #736257; border-bottom: 1px solid #ebdcd0;">Faz</td>
          <td style="padding: 8px 0; color: #2b211b; font-weight: 700; text-align: right; border-bottom: 1px solid #ebdcd0; text-transform: capitalize;">${escapeHtml(order.faz)}</td>
        </tr>
        <tr>
          <td style="width: 42%; padding: 8px 8px 8px 0; color: #736257; border-bottom: 1px solid #ebdcd0;">Cantidad de hojas</td>
          <td style="padding: 8px 0; color: #2b211b; font-weight: 700; text-align: right; border-bottom: 1px solid #ebdcd0;">${order.cantCopias}</td>
        </tr>
        ${observationRow}
      </tbody>
    </table>`;
}

export async function sendOrderConfirmationEmail(
  order: OrderSummaryForEmail,
  recipient: EmailRecipient,
  options?: SendOrderEmailOptions,
): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Duplik8 Imprenta';

  if (!apiKey || !senderEmail) {
    console.warn('BREVO_API_KEY o BREVO_SENDER_EMAIL no configurados; se omite el envío de correo.');
    return;
  }

  const isPrint = order.tipo === 'impresion';
  const subject = isPrint
    ? `Pedido de impresión #${order.IDPedido} recibido - Duplik8`
    : `Confirmación de compra #${order.IDPedido} - Duplik8`;

  const fullName = `${recipient.firstName} ${recipient.lastName}`.trim();
  const orderTypeLabel = isPrint ? 'Pedido de Impresión' : 'Compra de Insumos';

  const htmlContent = `
    <div style="background-color: #faf6f0; padding: 16px 8px; font-family: Georgia, 'Times New Roman', serif; color: #2b211b;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #fffdfa; border: 1px solid #ebdcd0; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #b91c1c; padding: 18px 16px; color: #ffffff;">
          <h1 style="margin: 0; font-size: 20px; font-weight: 700;">Duplik8 Imprenta</h1>
          <p style="margin: 4px 0 0; font-size: 14px; opacity: 0.92;">${orderTypeLabel} #${order.IDPedido}</p>
        </div>
        <div style="padding: 20px 16px;">
          <p style="margin: 0 0 12px; font-size: 15px;">Hola <strong>${escapeHtml(fullName || recipient.firstName)}</strong>,</p>
          <p style="margin: 0 0 18px; font-size: 14px; color: #736257; line-height: 1.5;">
            Recibimos tu pedido correctamente. A continuación te dejamos el resumen de tu operación:
          </p>

          <div style="background-color: #faf6f0; border: 1px solid #ebdcd0; border-radius: 6px; padding: 12px 14px; font-size: 13px; color: #736257;">
            <div><strong>Número de pedido:</strong> #${order.IDPedido}</div>
            <div style="margin-top: 4px;"><strong>Fecha:</strong> ${escapeHtml(formatDate(order.fecha))}</div>
            <div style="margin-top: 4px;"><strong>Estado:</strong> ${escapeHtml(order.estado)}</div>
          </div>

          ${buildOrderDetailsHtml(order, options)}

          <div style="margin-top: 20px; padding-top: 14px; border-top: 2px solid #ebdcd0; text-align: right;">
            <span style="font-size: 14px; color: #736257; margin-right: 8px;">${isPrint ? 'Total estimado:' : 'Total:'}</span>
            <span style="font-size: 20px; font-weight: 800; color: #b91c1c;">${formatMoney(order.total)}</span>
          </div>

          <p style="margin: 22px 0 0; font-size: 12px; color: #887467; text-align: center;">
            Podés consultar el estado actualizado de tu pedido desde la sección Mi Perfil en nuestra web.
          </p>
        </div>
      </div>
    </div>`;

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: recipient.email, name: fullName || recipient.email }],
        subject,
        htmlContent,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error(`Error al enviar correo con Brevo (${response.status}): ${errorText}`);
    }
  } catch (error) {
    console.error('No se pudo conectar con Brevo para enviar el correo:', error);
  }
}