export interface ApiResponse<DataType = any, OptionDataType = any> {
    success: boolean;
    data: DataType;
    option_data: OptionDataType;
    message?: string;
}
