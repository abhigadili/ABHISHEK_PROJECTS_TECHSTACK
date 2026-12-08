import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { sharedConstants } from 'src/app/shared/constants/shared-constants';
import { Service } from 'src/app/shared/services/service';
import { UiConfigService } from 'src/app/shared/services/ui-config.service';

@Component({
  selector: 'app-template-properties',
  templateUrl: './template-properties.component.html',
  styleUrls: ['./template-properties.component.scss'],
})
export class TemplatePropertiesComponent {
  private readonly defaultDateFormat: string =
  "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'";
  @Input() properties;
  @Input() partners;
  @Input() enumData;
  @Input() handlers;
  @Input() rcxSchemas = {};
  @Output() formStatus: EventEmitter<FormGroup> = new EventEmitter<FormGroup>();
  options = ['String', 'Number'];
  filteredPartners = [];
  config: any;
  formGroup: FormGroup = new FormGroup([]);
  handler = { resetBodyFieldDefs: this.resetBodyFieldDefs.bind(this)  }

  constructor(
    private uiConfigService: UiConfigService,
    private service: Service
  ) {}

  async ngOnInit() {
    // this.filteredPartners = this.partners || [];
    this.config =
      (await this.uiConfigService.getFormViewConfig('templates')) || {};
    this.properties = this.properties || {};
    if (this.properties?.partner) {
      this.properties.partner =
        this.properties.partner?._id || this.properties.partner;
    }
  }

  updateFormGroup(formGroup: FormGroup) {
    this.formGroup = formGroup;
    this.formGroup.controls['partnerFormControl']?.valueChanges.subscribe(
      (searchTerm) => {
        this.enumData.partners = this.filterPartners(searchTerm);
      },
    );
    this.enumData.partnerFormControl =
      this.formGroup.controls['partnerFormControl'];
    this.formStatus.emit(formGroup);
    this.formGroup.valueChanges.subscribe(() => {
      this.handlers.handleIsModifiedChange(true);
    });
  }

  async resetBodyFieldDefs() {
    const ignoredRCXFields = await this.uiConfigService.importRCXIgnoreFields();
    const rcxProcess = this.enumData?.['RCXProcess']?.find(e => e.value === this.properties?.rcxProcess);
    let formattedSchema = this.service.getFormattedSchema(
      this.rcxSchemas,
      rcxProcess,
      ignoredRCXFields
    );
    let rcxFieldOptions = formattedSchema.map((field) => field.label);
    const values = ['Error Code', 'Error Message', 'HTTP Status', 'Constant', 'Row Number'];
    this.properties.responseFileLayout.bodyFieldDefs = this.properties.responseFileLayout.bodyFieldDefs.filter(e => values.includes(e.value));
    this.properties.inputFileLayout.bodyFieldDefs = [];
    let sequenceCounter =0;
    formattedSchema.forEach((fs) => {
      if (fs.required) {
        sequenceCounter++;
        let updatedBodyField = this.updateBodyFields(fs, rcxFieldOptions);
        updatedBodyField.sequence = sequenceCounter;
        this.properties.inputFileLayout.bodyFieldDefs.push(updatedBodyField);
      }
    })
    if (this.handlers && this.handlers.regenerateTree) {
      this.handlers.regenerateTree();
    }
  }

    updateBodyFields(value, rcxFieldOptions) {
      if (!value) {
        return;
      }
      const type: string = value.type;
      const format: string = value.format || "";
  
      value.dataType =
        type[0].toUpperCase() + type.substring(1).toLowerCase();
      
      if(format.includes('date')){
        value.dataType = 'Date';
      }
      if (
        !this.enumData.DataType.map((x) => x.label).includes(value.dataType)
      ) {
        value.dataType = 'String';
      }
      if (value.dataType === 'String') {
        value.minLength = value?.minLength || 1;
        value.maxLength = value?.maxLength || 100;
      }

      value.rcxField = value.label;

      value.fieldName =
        !value.fieldName ||
        value.fieldName === sharedConstants.defaultFieldName ||
        rcxFieldOptions.includes(value.fieldName)
          ? value.rcxField
          : value.fieldName;
        if (value.dataType === 'Number') {
          value.format = '0';
          value.minValue = '1';
          value.maxValue = '10';
        }
        if (value.dataType === 'Date') {
          value.format = this.defaultDateFormat;
          value.sysDate = false;
        }
        value.editable = false;
        value.autoFixable = false;
        value.uniqueKeyFlag = false;
        value.uuid = false;
        value.fromFile = true;
        return value;
    }

  ngOnChanges() {
    this.enumData.partners = this.partners || [];
  }

  filterPartners(searchTerm: string) {
    return this.partners.filter((partner) =>
      partner.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    // this.enumData.Partner = this.partners || [];
  }

  resetRCXFields() {
    (
      ((this.properties || {}).inputFileLayout || {}).bodyFieldDefs || []
    ).forEach((def) => {
      def.rcxField = '';
    });
  }
}
