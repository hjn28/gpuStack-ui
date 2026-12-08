// Values must match the backend's category enum. The filter sends `type`
// as-is; clear the select to drop the filter.
export const DATA_TYPE_OPTIONS = [
  { label: 'dataManager.type.suggestion', value: 'suggestion' },
  { label: 'dataManager.type.criticism', value: 'criticism' },
  { label: 'dataManager.type.opinion', value: 'opinion' }
];

export const DATA_TYPE_LABEL_MAP = DATA_TYPE_OPTIONS.reduce(
  (labels, option) => {
    labels[option.value] = option.label;
    return labels;
  },
  {} as Record<string, string>
);
