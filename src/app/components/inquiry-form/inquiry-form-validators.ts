import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const inquiryValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const inquiryType = control.get('inquiryType')?.value;
  const sequenceNumber = control.get('sequenceNumber')?.value;
  const plateNumbers = control.get('plateNumbers')?.value;
  const plateLetters = control.get('plateLetters')?.value;

  if (inquiryType === 'sequence') {
    if (!sequenceNumber?.trim()) {
      return { sequenceNumberRequired: true };
    }

    if (!/^[0-9]{10}$/.test(sequenceNumber.trim())) {
      return { sequenceNumberInvalid: true };
    }
  }

  if (inquiryType === 'plate') {
    const errors: ValidationErrors = {};

    if (!plateNumbers?.trim()) {
      errors['plateNumberRequired'] = true;
    }

    if (!plateLetters?.trim()) {
      errors['plateLetterRequired'] = true;
    } else {
      const letters = plateLetters.trim();

      if (letters.length !== 3) {
        errors['PlateLetterLength'] = true;
      } else if (!/^[A-Za-z]{3}$/.test(letters)) {
        errors['PlateLetterFormat'] = true;
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  }

  return null;
};

export function pastDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    const selectedDate = new Date(`${value}T00:00:00`);

    if (Number.isNaN(selectedDate.getTime())) {
      return { invalidDate: true };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate >= today) {
      return { futureDateNotAllowed: true };
    }
    return null;
  };
}
