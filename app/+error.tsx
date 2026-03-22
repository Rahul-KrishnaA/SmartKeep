// app/+error.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function ErrorPage({ error }: { error: Error }) {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center p-8">
      <Text className="text-xl font-bold text-red-500 mb-2">Something went wrong</Text>
      <Text className="text-gray-600 text-center mb-6">{error.message}</Text>
      <TouchableOpacity onPress={() => router.replace('/')} className="bg-yellow-400 px-6 py-3 rounded-xl">
        <Text className="font-semibold">Go Home</Text>
      </TouchableOpacity>
    </View>
  );
}
