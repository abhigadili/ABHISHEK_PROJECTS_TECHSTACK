import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UtilsService } from '../../../shared/services/utils.service';

@Component({
  selector: 'app-create-edit-dependency',
  templateUrl: './create-edit-dependency.component.html',
  styleUrls: ['./create-edit-dependency.component.scss'],
})
export class CreateEditDependencyComponent implements OnInit {
  formGroup: FormGroup;
  newDependency: any = {
    name: '',
    type: '',
    list: [],
  };

  handlers: Record<string, any>;
  originalName = '';

  constructor(
    public dialogRef: MatDialogRef<CreateEditDependencyComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public utilsService: UtilsService,
  ) {}

  ngOnInit() {
    this.newDependency = this.data.row ? { ...this.data.row } : {};
    this.newDependency.list = this.newDependency.list || [];
    if (this.newDependency.list.length) {
      this.newDependency.list = this.data.integrations
        .filter((i) => this.newDependency.list.includes(i.id))
        .slice();
    }
    this.handlers = this.data.handlers;
    this.originalName = this.newDependency.name || '';

    // Initialize the form group with the reusable validator
    this.formGroup = new FormGroup({
      dependencyName: new FormControl(this.newDependency.name, [
        Validators.required,
        Validators.maxLength(50),
        this.utilsService.duplicateNameValidator(
          this.originalName,
          this.data.allDependencies,
        ),
      ]),
      dependencyType: new FormControl(this.newDependency.type, [
        Validators.required,
        Validators.maxLength(50),
      ]),
    });
  }

  onSave(): void {
    this.handlers.handleIsModifiedChange(true);
    const name = this.newDependency.name;
    const type = this.newDependency.type;
    const list = this.newDependency.list;

    const editedDependency = {
      name,
      type,
      list: list.map((l) => l.id),
    };

    this.dialogRef.close(editedDependency);
  }

  onDependencyListChange(event) {
    this.newDependency.list = event.input || [];
  }

  onNameChange() {
    this.formGroup.get('dependencyName').updateValueAndValidity();
  }
}
