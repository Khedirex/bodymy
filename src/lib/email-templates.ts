// Templates de e-mail (HTML). Módulo PURO — sem 'server-only' — para ser
// reutilizado tanto pelas rotas de servidor (src/lib/email.ts) quanto pelos
// scripts de operação (supabase/*.ts). Não importe nada de servidor aqui.
//
// As cores são literais, e não tokens do Tailwind: cliente de e-mail não
// roda CSS compilado. Os valores abaixo são os mesmos do app (honey-500,
// cream-50, ink-900) — se a paleta mudar, mudam aqui também.

const BRAND = '#D99114' // honey-500
const DARK = '#2D5440' // forest-600
const BASE = '#FDF8F0' // cream-50
const INK = '#2B2318' // ink-900
const MUTED = '#5C5346' // ink-700
const LINE = '#EBD9C2' // cream-300

function shell(inner: string): string {
  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:${BASE};font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${INK};">
  <div style="max-width:520px;margin:0 auto;padding:32px 20px;">
    ${inner}
    <p style="font-size:12px;color:#8A7E6E;text-align:center;margin-top:20px;">
      Neuro Miel · 21 días para tu claridad mental
    </p>
  </div>
</body>
</html>`
}

// Botão com texto ESCURO sobre o âmbar: branco sobre honey-500 dá 2,6:1 e
// some no celular ao sol. É a mesma regra do .btn-primary do app.
function botao(magicLink: string, label = 'ENTRAR A NEURO MIEL'): string {
  return `<div style="text-align:center;margin:26px 0;">
    <a href="${magicLink}" style="display:inline-block;background:${BRAND};color:${INK};text-decoration:none;font-weight:bold;font-size:17px;padding:16px 28px;border-radius:16px;">
      ${label}
    </a>
  </div>`
}

// Bloco extra de um produto: o que ela encontra no app, e um PDF quando o
// produto tem um. O PDF é opcional — o Neuro Miel entrega tudo no app.
export interface GuiaEmail {
  /** URL absoluta do PDF, quando o produto tem material para baixar. */
  pdfUrl?: string
  itens: string[] // o que ela encontra no app
  /** Emoji do produto, para o assunto do e-mail. */
  emoji?: string
}

// E-mail de BOAS-VINDAS (primeiro acesso). Acolhedor, linguagem simples.
export function welcomeHtml({
  primeiroNome,
  programaNome,
  magicLink,
  guia,
}: {
  primeiroNome: string
  programaNome: string
  magicLink: string
  guia?: GuiaEmail
}): string {
  const encontrar = guia?.itens ?? [
    'Tu rutina del día, cortita y fácil de seguir',
    'Todo el material de tu compra, en un solo lugar',
    'Tu progreso registrado, para que veas cuánto avanzaste',
  ]

  return shell(`
    <div style="text-align:center;margin-bottom:24px;">
      <div style="display:inline-block;width:56px;height:56px;line-height:56px;border-radius:16px;background:${DARK};color:#fff;font-size:26px;">🍯</div>
      <h1 style="font-size:22px;margin:14px 0 0;">¡Te damos la bienvenida${primeiroNome ? `, ${primeiroNome}` : ''}!</h1>
    </div>
    <div style="background:#fff;border-radius:20px;padding:24px;box-shadow:0 2px 12px rgba(43,35,24,.08);">
      <p style="font-size:16px;line-height:1.5;margin:0 0 16px;">
        Tu acceso a <strong>${programaNome}</strong> ya está activo. Son 21 días,
        unos 15 minutos al día — a tu ritmo, sin prisa.
      </p>
      <p style="font-size:16px;line-height:1.5;margin:0 0 8px;"><strong>Lo que vas a encontrar:</strong></p>
      <ul style="font-size:16px;line-height:1.6;margin:0 0 16px;padding-left:20px;color:${INK};">
        ${encontrar.map((i) => `<li>${i}</li>`).join('\n        ')}
      </ul>
      <p style="font-size:16px;line-height:1.5;margin:0 0 4px;">
        Para entrar por primera vez solo toca el botón de abajo — <strong>sin contraseña</strong>:
      </p>
      ${botao(magicLink)}
      ${
        guia?.pdfUrl
          ? `<div style="border:2px solid ${LINE};border-radius:14px;padding:16px;margin:0 0 12px;">
        <p style="font-size:16px;line-height:1.5;margin:0 0 6px;"><strong>📄 Tu guía en PDF</strong></p>
        <p style="font-size:14px;line-height:1.6;margin:0 0 12px;color:${MUTED};">
          Para tener a mano o imprimir. <strong>El día a día lo sigues en la app</strong> — el PDF es tu apoyo.
        </p>
        <div style="text-align:center;">
          <a href="${guia.pdfUrl}" style="display:inline-block;background:#fff;color:${DARK};border:2px solid ${LINE};text-decoration:none;font-weight:bold;font-size:15px;padding:12px 22px;border-radius:14px;">
            ⬇️ Descargar el PDF
          </a>
        </div>
      </div>`
          : ''
      }
      <div style="background:${BASE};border-radius:14px;padding:14px 16px;margin-top:8px;">
        <p style="font-size:14px;line-height:1.6;margin:0 0 8px;color:${MUTED};">
          📲 <strong>Consejo:</strong> después de entrar, agrega Neuro Miel a la pantalla de tu
          celular (la app te muestra cómo) para abrirlo con un toque.
        </p>
        <p style="font-size:14px;line-height:1.6;margin:0;color:${MUTED};">
          🔑 <strong>Las próximas veces es aún más fácil:</strong> abre la app, escribe tu correo y
          recibes un <strong>código de 6 dígitos</strong> para escribirlo ahí mismo — sin salir de la app.
          Si quieres, también puedes crear una contraseña.
        </p>
      </div>
      <p style="font-size:14px;line-height:1.5;color:${MUTED};margin:16px 0 0;">
        Cualquier duda, solo responde este correo. Estamos contigo. 💛
      </p>
    </div>
  `)
}
