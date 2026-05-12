import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import bedAPI from '../api/bedAPI'
import { useSocket } from '../context/SocketContext'

// Query keys
export const bedQueryKeys = {
  all: ['beds'],
  lists: () => [...bedQueryKeys.all, 'list'],
  list: (filters) => [...bedQueryKeys.lists(), { ...filters }],
  details: () => [...bedQueryKeys.all, 'detail'],
  detail: (id) => [...bedQueryKeys.details(), id],
  stats: () => [...bedQueryKeys.all, 'stats'],
  available: (filters) => [...bedQueryKeys.all, 'available', { ...filters }]
}

// Get all beds with filtering and socket integration
export const useGetBeds = (filters = {}) => {
  const queryClient = useQueryClient()
  const { socket } = useSocket()

  const query = useQuery({
    queryKey: bedQueryKeys.list(filters),
    queryFn: () => bedAPI.getBeds(filters),
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000
  })

  // Listen for bed status changes via socket
  useEffect(() => {
    if (!socket) return

    const handleBedStatusChanged = () => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.lists() })
    }

    socket.on('bed:statusChanged', handleBedStatusChanged)

    return () => {
      socket.off('bed:statusChanged', handleBedStatusChanged)
    }
  }, [socket, queryClient])

  return query
}

// Get single bed
export const useGetBed = (id, enabled = true) => {
  const queryClient = useQueryClient()
  const { socket } = useSocket()

  const query = useQuery({
    queryKey: bedQueryKeys.detail(id),
    queryFn: () => bedAPI.getBed(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000
  })

  // Listen for bed status changes via socket
  useEffect(() => {
    if (!socket) return

    const handleBedStatusChanged = () => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.detail(id) })
    }

    socket.on('bed:statusChanged', handleBedStatusChanged)

    return () => {
      socket.off('bed:statusChanged', handleBedStatusChanged)
    }
  }, [socket, queryClient, id])

  return query
}

// Get bed statistics with socket integration
export const useGetBedStats = () => {
  const queryClient = useQueryClient()
  const { socket } = useSocket()

  const query = useQuery({
    queryKey: bedQueryKeys.stats(),
    queryFn: () => bedAPI.getBedStats(),
    staleTime: 5 * 60 * 1000
  })

  // Listen for bed updates via socket
  useEffect(() => {
    if (!socket) return

    const handleBedStatusChanged = () => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.stats() })
    }

    socket.on('bed:statusChanged', handleBedStatusChanged)

    return () => {
      socket.off('bed:statusChanged', handleBedStatusChanged)
    }
  }, [socket, queryClient])

  return query
}

// Get available beds
export const useGetAvailableBeds = (filters = {}) => {
  return useQuery({
    queryKey: bedQueryKeys.available(filters),
    queryFn: () => bedAPI.getAvailableBeds(filters),
    staleTime: 5 * 60 * 1000
  })
}

// Create bed mutation
export const useCreateBed = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data) => bedAPI.createBed(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.stats() })
      if (onSuccessCallback) {
        onSuccessCallback(response.data?.bed)
      }
    }
  })
}

// Bulk create beds mutation
export const useBulkCreateBeds = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data) => bedAPI.bulkCreateBeds(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.stats() })
      if (onSuccessCallback) {
        onSuccessCallback(response.data?.beds)
      }
    }
  })
}

// Book bed mutation with optimistic update
export const useBookBed = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => bedAPI.bookBed(id, data),
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: bedQueryKeys.detail(id) })
      const previousBed = queryClient.getQueryData(bedQueryKeys.detail(id))
      queryClient.setQueryData(bedQueryKeys.detail(id), (old) => ({
        ...old,
        bed: { ...old.bed, status: 'Occupied' }
      }))
      return { previousBed }
    },
    onError: (error, { id }, context) => {
      if (context?.previousBed) {
        queryClient.setQueryData(bedQueryKeys.detail(id), context.previousBed)
      }
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.stats() })
      if (onSuccessCallback) {
        onSuccessCallback(response.data?.bed)
      }
    }
  })
}

// Release bed mutation
export const useReleaseBed = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => bedAPI.releaseBed(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.stats() })
      if (onSuccessCallback) {
        onSuccessCallback(response.data?.bed)
      }
    }
  })
}

// Update bed mutation
export const useUpdateBed = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => bedAPI.updateBed(id, data),
    onSuccess: (response, { id }) => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.lists() })
      if (onSuccessCallback) {
        onSuccessCallback(response.data?.bed)
      }
    }
  })
}

// Update bed status mutation
export const useUpdateBedStatus = (onSuccessCallback) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }) => bedAPI.updateBedStatus(id, status),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: bedQueryKeys.stats() })
      if (onSuccessCallback) {
        onSuccessCallback(response.data?.bed)
      }
    }
  })
}
