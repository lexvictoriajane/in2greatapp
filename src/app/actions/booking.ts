
'use server';

import { generatePractitionerMeetingDescription } from '@/ai/flows/practitioner-meeting-description-generator';

export async function createBookingRequest(formData: any) {
  // Simulating database save and payment initiation
  console.log('Booking Request:', formData);
  return { success: true, message: 'Booking request sent and payment processing initiated.' };
}

export async function getAIDescription(meetingType: string) {
  try {
    const result = await generatePractitionerMeetingDescription({ meetingType });
    return result.description;
  } catch (error) {
    console.error('AI Generation Error:', error);
    return 'Failed to generate description. Please try again.';
  }
}
