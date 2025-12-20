import { apiService } from '@/store/apiService';

export const servicesStatusApi = apiService.injectEndpoints({
    endpoints: (build) => ({
        getServicesStatus: build.query<any, void>({
            query: () => ({ url: '/test/services/status' }),
            providesTags: ['ServicesStatus'],
        }),
        sendTestEmail: build.mutation<any, { email: string }>({
            query: (body) => ({
                url: '/test/email/test',
                method: 'POST',
                body,
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useGetServicesStatusQuery, useSendTestEmailMutation } = servicesStatusApi;
