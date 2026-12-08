import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-create-edit-integration-parameter',
  templateUrl: './create-edit-integration-parameter.component.html',
  styleUrls: ['./create-edit-integration-parameter.component.scss'],
})
export class CreateEditIntegrationParameterComponent implements OnInit {
  integrationParams: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(50)]),
    type: new FormControl({ value: '', disabled: true }, [Validators.required, Validators.maxLength(50)]),
    value: new FormControl('', [Validators.required, Validators.maxLength(50)]),
  });

  handlers: any;
  templateType: any;
  parameterVariables: any = [];
  dataTypes: any = [];
  parameterDataTypes: any  = [];
  existingParameters: any[] = [];
  originalParameterName: string = '';

  constructor(
    public dialogRef: MatDialogRef<CreateEditIntegrationParameterComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  ngOnInit() {
    this.existingParameters = this.data.allParameters || [];
    this.originalParameterName = !Array.isArray(this.data.row) ? this.data.row.name || '' : '';

    this.integrationParams.setValue(
      !Array.isArray(this.data.row)
        ? { ...this.data.row }
        : {
            name: '',
            type: '',
            value: '',
          },
    );

    this.integrationParams.get('name')?.setValidators([
      Validators.required, 
      Validators.maxLength(50)
    ]);

    // Disable name field in edit mode
    if (this.isEditMode) {
      this.integrationParams.get('name')?.disable();
    }

    this.handlers = this.data.handlers;
    this.templateType = this.data.templateType;
    this.loadParameterData();
    if (!Array.isArray(this.data.row) && this.data.row.name) {
      // We're in edit mode, populate the dataTypes array
      this.onParameterNameChange(this.data.row.name, 'fromEdit');
    }
  }


  loadParameterData(): void {
    const enumData = this.handlers?.getEnumsByType('IntegrationParameters');    
    if (enumData && Array.isArray(enumData)) {
      this.parameterVariables = enumData.filter(
        parameter => {
          if (parameter.context === this.templateType) {
            return true;
          }
        }
      );
    }
  }

  get availableParameters() {
    const usedParameterNames = this.existingParameters
      .map((param) => param.name)
      .filter((name) => name !== this.originalParameterName);

    return this.parameterVariables.filter(
      (parameter) => !usedParameterNames.includes(parameter.value)
    );
  }

  get isCreateDisabled() {
    return this.availableParameters.length === 0;
  }

  get isEditMode() {
    return !Array.isArray(this.data.row) && this.data.row.name;
  }

  onSave(): void {
    if (this.integrationParams.valid) {
      this.handlers.handleIsModifiedChange(true);
      const formValue = {
        ...this.integrationParams.value,
        name: this.integrationParams.get('name').value, // Get value even if disabled
        type: this.integrationParams.get('type').value,
      };

      this.dialogRef.close(formValue);
    }
  }

  onParameterNameChange(selectedParameter: any, source) {
    if (source !== 'fromEdit') {
      this.integrationParams.get('value').setValue('');
    }
    let filteredParameter = this.parameterVariables.find(parameter => {
      return selectedParameter === parameter.value;
    })
    if (filteredParameter) {
      this.integrationParams.get('type').setValue(filteredParameter.valueType);
    }
  }

  onParameterTypeChange() {
    this.integrationParams.get('value').setValue('');
  }

}
