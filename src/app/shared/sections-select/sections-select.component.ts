import {Component, EventEmitter, Input, Output} from '@angular/core';

@Component({
    selector: 'app-sections-select',
    templateUrl: './sections-select.component.html',
    styleUrls: [
        'sections-select.scss'
    ]
})
export class SectionsSelectComponent {
    @Input() sections = [{
        name: 'A',
        isSelected: true
    }, {
        name: 'B',
        isSelected: false
    }, {
        name: 'C',
        isSelected: true
    }];
    @Output() sectionChanged = new EventEmitter();

    sectionChange(section) {
        this.sectionChanged.emit(section);
    }
}
