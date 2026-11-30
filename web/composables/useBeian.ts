/** 备案信息与官方查询链接（前台页脚 / 后台预览共用，避免两处各写一份解析逻辑）。 */

/** 工信部 ICP 备案查询 */
export const ICP_BEIAN_URL = 'https://beian.miit.gov.cn/'
/** 公安部联网备案查询首页 */
export const POLICE_BEIAN_HOME = 'https://beian.mps.gov.cn/'

export interface BeianFields {
  /** ICP 备案号，如：粤ICP备XXXXXXXX号 */
  icp?: string
  /** 公安网备展示文案，如：京公网安备 11010802036736号 */
  police?: string
  /** 公安备案查询编号；留空时自动从 police 文案中提取连续数字 */
  police_code?: string
}

/** 公安备案查询编号：优先用后台显式配置，否则从备案号里提取数字串 */
export function policeCodeFrom(fields: BeianFields): string {
  const explicit = (fields.police_code || '').trim()
  if (explicit) return explicit
  return (fields.police || '').match(/\d{6,}/)?.[0] || ''
}

/** 公安网备查询链接；没有编号时退回公安部备案首页，避免生成无效链接 */
export function policeBeianUrl(fields: BeianFields): string {
  const code = policeCodeFrom(fields)
  return code
    ? `https://beian.mps.gov.cn/#/query/webSearch?code=${encodeURIComponent(code)}`
    : POLICE_BEIAN_HOME
}
