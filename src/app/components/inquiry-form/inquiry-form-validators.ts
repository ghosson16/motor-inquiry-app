import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const inquiryValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const inquiryType = control.get('inquiryType')?.value;
  const sequenceNumber = control.get('sequenceNumber')?.value;
  const plateNumbers = control.get('plateNumbers')?.value;
  const plateLetters = control.get('plateLetters')?.value;

  if (inquiryType === 'sequence') {
    if (!sequenceNumber || sequenceNumber.trim() === '') {
      return { sequenceNumberRequired: true };
    }
  } else if (inquiryType === 'plate') {
    if (!plateNumbers || plateNumbers.trim() === '') {
      if (!plateLetters || plateLetters.trim() === '') {
        return { plateNumberRequired: true, plateLetterRequired: true };
      }
      return { plateNumberRequired: true };
    }

    if (plateLetters.trim().length !== 3) {
      return { PlateLetterLength: true };
    }
  }
  return null;
};

export function pastDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const selectedDate = new Date(control.value);
    const today = new Date();
    today.getDate();
    selectedDate.getDate();
    if (selectedDate >= today) {
      return { futureDateNotAllowed: true };
    }
    return null;
  };
}
