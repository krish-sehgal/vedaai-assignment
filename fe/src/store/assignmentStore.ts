import { create } from "zustand";

type QuestionType = {
    id: string;
    type: string;
    count: number;
    marks: number;
}

type Assignment = {
    id: string;
    title: string;
    assignedOn: string;
    due: string;
};

type AssignmentStore = {
    dueDate: string;
    instructions: string;
    file: File | null;
    questionTypes: QuestionType[];

    assignments: Assignment[];

    generatedPaper: object | null;
    isGenerating: boolean;

    setDueDate: (date: string) => void;
    setInstructions: (text: string) => void;
    setFile: (file: File | null) => void;
    setQuestionTypes: (types: QuestionType[]) => void;
    addAssignment: (a: Assignment) => void;
    setGeneratedPaper: (paper: object | null) => void;
    setIsGenerating: (val: boolean) => void;
    resetForm: () => void;
};

export const useAssignmentStore = create<AssignmentStore>((set) => ({
    dueDate: "",
    instructions: "",
    file: null,
    questionTypes: [
        { id: "1", type: "Multiple Choice Questions", count: 4, marks: 1 },
        { id: "2", type: "Short Questions", count: 3, marks: 2 },
    ],
    assignments: [],
    generatedPaper: null,
    isGenerating: false,

    setDueDate: (date) => set({ dueDate: date }),
    setInstructions: (text) => set({ instructions: text }),
    setFile: (file) => set({ file }),
    setQuestionTypes: (types) => set({ questionTypes: types }),
    addAssignment: (a) => set((state) => ({ assignments: [...state.assignments, a] })),
    setGeneratedPaper: (paper) => set({ generatedPaper: paper }),
    setIsGenerating: (val) => set({ isGenerating: val }),
    resetForm: () => set({
        dueDate: "",
        instructions: "",
        file: null,
        questionTypes: [
            { id: "1", type: "Multiple Choice Questions", count: 4, marks: 1 },
            { id: "2", type: "Short Questions", count: 3, marks: 2 },
        ],
    }),
}));