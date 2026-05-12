import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import patientAPI from '../api/patientAPI'

// Query Keys for React Query
export const patientQueryKeys = {
  all: ['patients'],
  lists: () => [...patientQueryKeys.all, 'list'],
  list: (filters) => [...patientQueryKeys.lists(), { ...filters }],
  details: () => [...patientQueryKeys.all, 'detail'],
  detail: (id) => [...patientQueryKeys.details(), id],
  stats: () => [...patientQueryKeys.all, 'stats'],
  history: (id) => [...patientQueryKeys.all, 'history', id]
}

// Get all patients with filtering
export const useGetPatients = (filters = {}) => {
  return useQuery({
    queryKey: patientQueryKeys.list(filters),
    queryFn: () => patientAPI.getPatients(filters),
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000 // 5 minutes
  })
}

// Get single patient
export const useGetPatient = (id, enabled = true) => {
  return useQuery({
    queryKey: patientQueryKeys.detail(id),
    queryFn: () => patientAPI.getPatient(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000
  })
}

// Get patient statistics
export const useGetPatientStats = () => {
  return useQuery({
    queryKey: patientQueryKeys.stats(),
    queryFn: () => patientAPI.getPatientStats(),
    staleTime: 5 * 60 * 1000 // 5 minutes
  })
}

// Get patient history with admissions
export const useGetPatientHistory = (id, enabled = true) => {
  return useQuery({
    queryKey: patientQueryKeys.history(id),
    queryFn: () => patientAPI.getPatientHistory(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000
  })
}

// Create patient mutation
export const useCreatePatient = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data) => patientAPI.createPatient(data),
    onSuccess: (response) => {
      // Invalidate patient list to refetch
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.lists() })
      // Invalidate stats to update counts
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.stats() })

      if (onSuccessCallback) {
        onSuccessCallback(response.data?.patient)
      }
    }
  })
}

// Update patient mutation
export const useUpdatePatient = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => patientAPI.updatePatient(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: patientQueryKeys.detail(id) })

      // Snapshot previous data
      const previousPatient = queryClient.getQueryData(patientQueryKeys.detail(id))

      // Optimistically update with new data
      queryClient.setQueryData(patientQueryKeys.detail(id), (old) => ({
        ...old,
        patient: { ...old.patient, ...data }
      }))

      return { previousPatient }
    },
    onError: (error, { id }, context) => {
      // Rollback on error
      if (context?.previousPatient) {
        queryClient.setQueryData(patientQueryKeys.detail(id), context.previousPatient)
      }
    },
    onSuccess: (response, { id }) => {
      // Invalidate lists to keep in sync
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.lists() })

      if (onSuccessCallback) {
        onSuccessCallback(response.data?.patient)
      }
    }
  })
}

// Delete patient mutation
export const useDeletePatient = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => patientAPI.deletePatient(id),
    onSuccess: (response, id) => {
      // Remove from list cache
      queryClient.removeQueries({ queryKey: patientQueryKeys.detail(id) })
      // Invalidate patient lists
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.lists() })
      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.stats() })

      if (onSuccessCallback) {
        onSuccessCallback()
      }
    }
  })
}

// Admit patient mutation
export const useAdmitPatient = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => patientAPI.admitPatient(id, data),
    onSuccess: (response, { id }) => {
      // Update patient detail cache
      queryClient.setQueryData(patientQueryKeys.detail(id), response.data)
      // Invalidate lists to update admission status
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.lists() })
      // Invalidate stats to update admitted count
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.stats() })

      if (onSuccessCallback) {
        onSuccessCallback(response.data?.patient)
      }
    }
  })
}

// Discharge patient mutation
export const useDischargePatient = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => patientAPI.dischargePatient(id, data),
    onSuccess: (response, { id }) => {
      // Update patient detail cache
      queryClient.setQueryData(patientQueryKeys.detail(id), response.data)
      // Invalidate lists to update admission status
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.lists() })
      // Invalidate stats to update admission count
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.stats() })

      if (onSuccessCallback) {
        onSuccessCallback(response.data?.patient)
      }
    }
  })
}
