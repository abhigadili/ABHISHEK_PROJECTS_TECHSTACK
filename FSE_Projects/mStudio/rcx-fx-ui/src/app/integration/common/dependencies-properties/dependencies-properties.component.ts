import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { UiConfigService } from 'src/app/shared/services/ui-config.service';

@Component({
  selector: 'app-dependencies-properties',
  templateUrl: './dependencies-properties.component.html',
  styleUrls: ['./dependencies-properties.component.scss'],
})
export class DependenciesPropertiesComponent implements OnInit {
  @Input() integrations;
  @Input() data;
  @Input() handlers;
  @Input() properties;
  @Output() formStatus: EventEmitter<FormGroup> = new EventEmitter<FormGroup>();
    
  config: any;
  type: any[] = [];
  requiredData: any = {};

  constructor(private uiConfigService: UiConfigService) {}

  async ngOnInit() {
    this.type = await this.handlers.getEnumsByType('DependencyType');
    this.config = (await this.uiConfigService.getFormViewConfig('integrations')) || {};

    this.integrations = this.integrations.map((i) => {
      return { name: i.name, id: i._id };
    });

    this.requiredData = {
      type: this.type,
      integrations: this.integrations,
    };
  }

  updateFormGroup(formGroup: FormGroup) {
    this.formStatus.emit(formGroup);
    formGroup.valueChanges.subscribe(() => {
      this.handlers.handleIsModifiedChange(true);
    });
  }
}
