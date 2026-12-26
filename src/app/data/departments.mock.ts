import { Department } from '../shared/models/department.model';

export const DEPARTMENTS: Department[] = [

    {
        id: 1,
        name: 'Development',
        description: 'Responsible for software development and maintenance.',
        isActive: true
    },

    {
        id: 2,
        name: 'Human Resources',
        description: 'Responsible for employee management and recruitment.',
        isActive: true
    },

    {
        id: 3,
        name: 'Sales',
        description: 'Responsible for sales and customer relationships.',
        isActive: true
    },

    {
        id: 4,
        name: 'Finance',
        description: 'Responsible for financial management and accounting.',
        isActive: true
    },

    {
        id: 5,
        name: 'Operations',
        description: 'Responsible for daily business operations.',
        isActive: true
    }

];