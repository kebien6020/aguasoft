import pino from 'pino'

const transport = process.env.LOG_FORMAT === 'json' ? undefined : {
  target: 'pino-pretty',
  options: {
    singleLine: true,
  },
}

export const root = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  ...(transport ? { transport } : {}),
})

