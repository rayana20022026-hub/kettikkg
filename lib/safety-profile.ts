/**
 * Safety profile completeness check.
 * Returns the list of incomplete fields and an overall percentage.
 * A driver cannot publish trips until all required fields are filled.
 */

export type SafetyField = {
  key: string;
  labelRu: string;
  labelKg: string;
  labelEn: string;
  filled: boolean;
};

export type SafetyProfile = {
  photoUrl?: string | null;
  fullName?: string | null;
  carModel?: string | null;
  carNumber?: string | null;
  licenseNumber?: string | null;
  licensePhotoUrl?: string | null;
  vehicleRegUrl?: string | null;
  emergencyName?: string | null;
  emergencyPhone?: string | null;
};

export function checkSafetyProfile(profile: SafetyProfile): {
  fields: SafetyField[];
  pct: number;      // 0–100
  complete: boolean;
} {
  const fields: SafetyField[] = [
    {
      key: "fullName",
      labelRu: "Полное имя",
      labelKg: "Толук аты-жөнү",
      labelEn: "Full name",
      filled: Boolean(profile.fullName?.trim()),
    },
    {
      key: "photoUrl",
      labelRu: "Фото профиля",
      labelKg: "Профиль сүрөтү",
      labelEn: "Profile photo",
      filled: Boolean(profile.photoUrl?.trim()),
    },
    {
      key: "carModel",
      labelRu: "Марка автомобиля",
      labelKg: "Унаанын маркасы",
      labelEn: "Car make/model",
      filled: Boolean(profile.carModel?.trim()),
    },
    {
      key: "carNumber",
      labelRu: "Гос. номер",
      labelKg: "Мамлекеттик номер",
      labelEn: "License plate",
      filled: Boolean(profile.carNumber?.trim()),
    },
    {
      key: "licenseNumber",
      labelRu: "Номер водительского удостоверения",
      labelKg: "Айдоочулук күбөлүктүн номери",
      labelEn: "Driver's license number",
      filled: Boolean(profile.licenseNumber?.trim()),
    },
    {
      key: "licensePhotoUrl",
      labelRu: "Фото водительского удостоверения",
      labelKg: "Айдоочулук күбөлүктүн сүрөтү",
      labelEn: "Driver's license photo",
      filled: Boolean(profile.licensePhotoUrl?.trim()),
    },
    {
      key: "vehicleRegUrl",
      labelRu: "Тех. паспорт автомобиля",
      labelKg: "Унаанын техникалык паспорту",
      labelEn: "Vehicle registration document",
      filled: Boolean(profile.vehicleRegUrl?.trim()),
    },
    {
      key: "emergencyName",
      labelRu: "Контакт экстренной помощи (имя)",
      labelKg: "Шашылыш байланыш (аты)",
      labelEn: "Emergency contact (name)",
      filled: Boolean(profile.emergencyName?.trim()),
    },
    {
      key: "emergencyPhone",
      labelRu: "Контакт экстренной помощи (телефон)",
      labelKg: "Шашылыш байланыш (телефон)",
      labelEn: "Emergency contact (phone)",
      filled: Boolean(profile.emergencyPhone?.trim()),
    },
  ];

  const done = fields.filter((f) => f.filled).length;
  const pct = Math.round((done / fields.length) * 100);
  return { fields, pct, complete: pct === 100 };
}
