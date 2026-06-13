/**
 * パスワードを Unicode 正規化（NFC）する。
 *
 * ひらがな・カタカナ（特に濁点・半濁点付き「が」「ぱ」など）は、IME や端末によって
 * 合成済み文字（NFC）と結合文字列（NFD）の2通りで入力されることがある。
 * 見た目が同じでもコードポイント列が異なると bcrypt のハッシュが一致しないため、
 * ハッシュ生成時・照合時の両方で NFC に正規化してから扱う。
 */
export function normalizePassword(password: string): string {
  return password.normalize('NFC')
}
