import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UtilsService } from '../../../shared/services/utils.service';

interface AlertDialogData {
  row?: any;
  handlers: any;
  allAlerts: any[];
  [key: string]: any;
}
@Component({
  selector: 'app-create-edit-alert',
  templateUrl: './create-edit-alert.component.html',
  styleUrls: ['./create-edit-alert.component.scss'],
})
export class CreateEditAlertComponent implements OnInit {
  formGroup: FormGroup;
  originalName = '';

  handlers: any;

  constructor(
    public dialogRef: MatDialogRef<CreateEditAlertComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AlertDialogData,
    public utilsService: UtilsService,
  ) {}

  ngOnInit() {
    const formValues = !Array.isArray(this.data.row)
      ? { ...this.data.row }
      : {
          name: '',
          type: '',
          email: '',
        };

    this.originalName = formValues.name || '';
    this.handlers = this.data.handlers;

    this.formGroup = new FormGroup({
      name: new FormControl(formValues.name, [
        Validators.required,
        Validators.maxLength(50),
        this.utilsService.duplicateNameValidator(
          this.originalName,
          this.data.allAlerts,
        ),
      ]),
      type: new FormControl(formValues.type, [
        Validators.required,
        Validators.maxLength(50),
      ]),
      email: new FormControl(formValues.email, [
        Validators.required,
        Validators.pattern(
          '^([a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4})(,\\s*[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4})*$',
        ),
        Validators.maxLength(500),
      ]),
    });
  }

  onSave(): void {
    this.handlers.handleIsModifiedChange(true);
    this.dialogRef.close(this.formGroup.value);
  }

  onNameChange() {
    this.formGroup.get('name').updateValueAndValidity();
  }
}
