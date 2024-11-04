import axiosInstance from "@/api/axiosInstance";

export const CustomerService = {
    fetchData: async () => {
        try {
            const response = await axiosInstance.get('/Menu/GetListMenuItem');
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
}
