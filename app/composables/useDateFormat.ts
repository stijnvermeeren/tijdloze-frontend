import { useDateFormat } from '@vueuse/core'

interface DateFormatOptions {
  format?: string
}

export default function (dateString: string, options: DateFormatOptions = {}): string | undefined {
  const date = new Date(dateString)
  if (!Number.isNaN(date.getTime())) {
    const format = options.format || 'D MMMM YYYY, H:mm'
    return useDateFormat(date, format, { locales: 'nl' }).value
  }
}
