'use server';
/**
 * @fileOverview An AI-powered tool for practitioners to generate compelling and descriptive text for their meeting types.
 *
 * - generatePractitionerMeetingDescription - A function that handles the generation of meeting descriptions.
 * - PractitionerMeetingDescriptionGeneratorInput - The input type for the generatePractitionerMeetingDescription function.
 * - PractitionerMeetingDescriptionGeneratorOutput - The return type for the generatePractitionerMeetingDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PractitionerMeetingDescriptionGeneratorInputSchema = z.object({
  meetingType: z
    .string()
    .describe(
      'The type of meeting for which to generate a description (e.g., "Spiritual Guidance Session", "Chakra Balancing").'
    ),
});
export type PractitionerMeetingDescriptionGeneratorInput = z.infer<
  typeof PractitionerMeetingDescriptionGeneratorInputSchema
>;

const PractitionerMeetingDescriptionGeneratorOutputSchema = z.object({
  description: z
    .string()
    .describe('A compelling and engaging description for the specified meeting type.'),
});
export type PractitionerMeetingDescriptionGeneratorOutput = z.infer<
  typeof PractitionerMeetingDescriptionGeneratorOutputSchema
>;

export async function generatePractitionerMeetingDescription(
  input: PractitionerMeetingDescriptionGeneratorInput
): Promise<PractitionerMeetingDescriptionGeneratorOutput> {
  return practitionerMeetingDescriptionGeneratorFlow(input);
}

const generateMeetingDescriptionPrompt = ai.definePrompt({
  name: 'generateMeetingDescriptionPrompt',
  input: {schema: PractitionerMeetingDescriptionGeneratorInputSchema},
  output: {schema: PractitionerMeetingDescriptionGeneratorOutputSchema},
  prompt: `You are an expert copywriter specializing in creating compelling and engaging descriptions for spiritual and wellness services. Your goal is to help practitioners attract clients by crafting clear, inviting, and benefit-oriented text.

Generate a comprehensive and engaging description for a service of the type: "{{{meetingType}}}".
The description should:
- Clearly explain what the service entails.
- Highlight the benefits a client can expect.
- Use an empathetic, supportive, and professional tone.
- Be suitable for a website listing to attract new clients.`,
});

const practitionerMeetingDescriptionGeneratorFlow = ai.defineFlow(
  {
    name: 'practitionerMeetingDescriptionGeneratorFlow',
    inputSchema: PractitionerMeetingDescriptionGeneratorInputSchema,
    outputSchema: PractitionerMeetingDescriptionGeneratorOutputSchema,
  },
  async (input) => {
    const {output} = await generateMeetingDescriptionPrompt(input);
    return output!;
  }
);
